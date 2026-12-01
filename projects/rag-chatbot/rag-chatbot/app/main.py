from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from . import config
from .rag import RAG

app = FastAPI(title="Document Q&A (RAG)")
rag = RAG(persist_dir=str(Path(config.DATA_DIR) / "chroma"))


class AskIn(BaseModel):
    question: str
    doc_ids: list[str] | None = None


@app.get("/api/health")
def health():
    return {"status": "ok", "llm_configured": bool(config.ANTHROPIC_API_KEY),
            "model": config.ANTHROPIC_MODEL}


@app.get("/api/documents")
def documents():
    return rag.list_documents()


@app.post("/api/upload")
def upload(files: list[UploadFile] = File(...)):
    added, errors = [], []
    for f in files:
        data = f.file.read()
        if not f.filename.lower().endswith(".pdf"):
            errors.append(f"{f.filename}: only PDF files are supported.")
        elif len(data) > config.MAX_UPLOAD_MB * 1024 * 1024:
            errors.append(f"{f.filename}: larger than {config.MAX_UPLOAD_MB} MB.")
        else:
            try:
                added.append(rag.add_pdf(data, f.filename))
            except ValueError as exc:
                errors.append(str(exc))
    return {"added": added, "errors": errors}


@app.delete("/api/documents/{doc_id}")
def delete(doc_id: str):
    rag.delete_document(doc_id)
    return {"deleted": doc_id}


@app.post("/api/ask")
def ask(body: AskIn):
    q = body.question.strip()
    if not q:
        raise HTTPException(400, "Type a question first.")
    try:
        return rag.answer(q, body.doc_ids)
    except Exception as exc:
        raise HTTPException(502, f"The language model request failed: {exc}")


app.mount("/", StaticFiles(directory=Path(__file__).parent / "static", html=True), name="static")
