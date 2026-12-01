"""Core RAG logic: PDF -> chunks -> embeddings (ChromaDB) -> retrieval -> LLM answer."""
import io
import re
import uuid

import chromadb
from pypdf import PdfReader

from . import config

SYSTEM_PROMPT = (
    "You answer questions using ONLY the numbered context passages provided. "
    "Cite the passages you used with bracket numbers like [1] or [2][3] right after the claim. "
    "If the context does not contain the answer, say you could not find it in the uploaded documents. "
    "Be concise and do not invent facts."
)


def split_text(text: str, size: int = 800, overlap: int = 120) -> list[str]:
    """Paragraph/sentence-aware chunking with character overlap."""
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text).strip()
    if not text:
        return []
    overlap = max(0, min(overlap, size // 2))

    pieces: list[str] = []
    for para in re.split(r"\n\s*\n", text):
        para = " ".join(para.split())
        if not para:
            continue
        if len(para) <= size:
            pieces.append(para)
            continue
        for sent in re.split(r"(?<=[.!?])\s+", para):
            if len(sent) <= size:
                pieces.append(sent)
            else:  # very long run-on text: hard split
                step = max(1, size - overlap)
                pieces += [sent[i:i + size] for i in range(0, len(sent), step)]

    chunks: list[str] = []
    cur = ""
    for p in pieces:
        if cur and len(cur) + len(p) + 1 > size:
            chunks.append(cur)
            tail = cur[-overlap:] if overlap else ""
            if " " in tail:
                tail = tail[tail.index(" ") + 1:]
            cur = (tail + " " + p).strip()
        else:
            cur = f"{cur} {p}".strip() if cur else p
    if cur:
        chunks.append(cur)
    return chunks


class RAG:
    def __init__(self, persist_dir=None, chunk_size=None, chunk_overlap=None,
                 top_k=None, min_score=None, collection="documents"):
        self.chunk_size = chunk_size or config.CHUNK_SIZE
        self.chunk_overlap = config.CHUNK_OVERLAP if chunk_overlap is None else chunk_overlap
        self.top_k = top_k or config.TOP_K
        self.min_score = config.MIN_SCORE if min_score is None else min_score
        self.client = (chromadb.PersistentClient(path=persist_dir)
                       if persist_dir else chromadb.EphemeralClient())
        self.col = self.client.get_or_create_collection(
            collection, metadata={"hnsw:space": "cosine"})

    # ---------- ingestion ----------
    def add_pdf(self, data: bytes, filename: str) -> dict:
        try:
            reader = PdfReader(io.BytesIO(data))
            pages = [(i + 1, page.extract_text() or "") for i, page in enumerate(reader.pages)]
        except Exception as exc:
            raise ValueError(f"Could not read '{filename}'. Is it a valid PDF?") from exc

        doc_id = uuid.uuid4().hex[:12]
        ids, docs, metas = [], [], []
        for page_no, text in pages:  # chunk per page so citations carry page numbers
            for j, chunk in enumerate(split_text(text, self.chunk_size, self.chunk_overlap)):
                ids.append(f"{doc_id}-{page_no}-{j}")
                docs.append(chunk)
                metas.append({"doc_id": doc_id, "filename": filename, "page": page_no})
        if not docs:
            raise ValueError(f"No text found in '{filename}'. Scanned PDFs need OCR first.")
        for i in range(0, len(docs), 100):
            self.col.add(ids=ids[i:i + 100], documents=docs[i:i + 100], metadatas=metas[i:i + 100])
        return {"doc_id": doc_id, "filename": filename, "pages": len(pages), "chunks": len(docs)}

    def list_documents(self) -> list[dict]:
        metas = self.col.get(include=["metadatas"])["metadatas"] or []
        out: dict[str, dict] = {}
        for m in metas:
            d = out.setdefault(m["doc_id"], {"doc_id": m["doc_id"], "filename": m["filename"],
                                             "chunks": 0, "pages": 0})
            d["chunks"] += 1
            d["pages"] = max(d["pages"], m["page"])
        return sorted(out.values(), key=lambda d: d["filename"].lower())

    def delete_document(self, doc_id: str) -> None:
        self.col.delete(where={"doc_id": doc_id})

    # ---------- retrieval ----------
    def retrieve(self, question: str, doc_ids=None, top_k=None, min_score=None) -> list[dict]:
        total = self.col.count()
        if total == 0:
            return []
        k = min(top_k or self.top_k, total)
        where = None
        if doc_ids:
            where = {"doc_id": doc_ids[0]} if len(doc_ids) == 1 else {"doc_id": {"$in": doc_ids}}
        res = self.col.query(query_texts=[question], n_results=k, where=where,
                             include=["documents", "metadatas", "distances"])
        floor = self.min_score if min_score is None else min_score
        hits = []
        for text, meta, dist in zip(res["documents"][0], res["metadatas"][0], res["distances"][0]):
            score = round(1 - dist, 3)  # cosine similarity
            if score >= floor:
                hits.append({"text": text, "filename": meta["filename"],
                             "page": meta["page"], "score": score})
        return hits

    # ---------- generation ----------
    def answer(self, question: str, doc_ids=None) -> dict:
        hits = self.retrieve(question, doc_ids)
        if not hits:
            return {"answer": "I could not find anything relevant in the uploaded documents.",
                    "sources": []}
        sources = [{"n": i + 1, **h} for i, h in enumerate(hits)]
        context = "\n\n".join(f"[{s['n']}] ({s['filename']}, p.{s['page']})\n{s['text']}" for s in sources)

        if not config.ANTHROPIC_API_KEY:
            return {"answer": "No ANTHROPIC_API_KEY is set, so here are the closest passages instead. "
                              "Add a key to .env to get written answers.", "sources": sources}
        import anthropic
        client = anthropic.Anthropic(api_key=config.ANTHROPIC_API_KEY)
        msg = client.messages.create(
            model=config.ANTHROPIC_MODEL, max_tokens=800, system=SYSTEM_PROMPT,
            messages=[{"role": "user",
                       "content": f"Context:\n{context}\n\nQuestion: {question}"}])
        text = "".join(b.text for b in msg.content if getattr(b, "type", "") == "text")
        return {"answer": text.strip(), "sources": sources}
