"""Measure retrieval quality and tune chunking.

A question counts as a HIT at rank r if the r-th retrieved chunk contains every
string in `must_contain` (case-insensitive).

Usage (from project root):
    python -m eval.evaluate --pdf path/to/doc.pdf --questions eval/questions.json
"""
import argparse
import itertools
import json
import uuid
from pathlib import Path

from app.rag import RAG


def run(pdf_bytes, name, questions, size, overlap, k):
    rag = RAG(chunk_size=size, chunk_overlap=overlap, top_k=k, min_score=0.0,
              collection="e" + uuid.uuid4().hex[:10])
    rag.add_pdf(pdf_bytes, name)
    hits_at_k = hits_at_1 = 0
    rr = 0.0
    for item in questions:
        needles = [s.lower() for s in item["must_contain"]]
        ranks = [i for i, h in enumerate(rag.retrieve(item["question"]), 1)
                 if all(s in h["text"].lower() for s in needles)]
        if ranks:
            hits_at_k += 1
            hits_at_1 += ranks[0] == 1
            rr += 1 / ranks[0]
    n = len(questions)
    return hits_at_1 / n, hits_at_k / n, rr / n


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pdf", required=True)
    ap.add_argument("--questions", required=True)
    ap.add_argument("--sizes", type=int, nargs="+", default=[400, 800, 1200])
    ap.add_argument("--overlaps", type=int, nargs="+", default=[0, 100, 200])
    ap.add_argument("--ks", type=int, nargs="+", default=[3, 5])
    a = ap.parse_args()

    pdf = Path(a.pdf).read_bytes()
    questions = json.loads(Path(a.questions).read_text())
    print(f"{len(questions)} test questions\n")
    print(f"{'size':>6} {'overlap':>8} {'k':>3} {'hit@1':>7} {'hit@k':>7} {'MRR':>6}")
    best = None
    for size, ov, k in itertools.product(a.sizes, a.overlaps, a.ks):
        if ov >= size // 2:
            continue
        h1, hk, mrr = run(pdf, Path(a.pdf).name, questions, size, ov, k)
        print(f"{size:>6} {ov:>8} {k:>3} {h1:>7.0%} {hk:>7.0%} {mrr:>6.2f}")
        if best is None or (hk, mrr) > best[0]:
            best = ((hk, mrr), size, ov, k)
    _, size, ov, k = best
    print(f"\nBest: CHUNK_SIZE={size} CHUNK_OVERLAP={ov} TOP_K={k}  -> put these in your .env")


if __name__ == "__main__":
    main()
