# Document Q&A Chatbot (RAG)

Upload PDFs, ask questions in plain English, and get answers with **source citations** (file name + page number).
Built with **Python, FastAPI, ChromaDB, an LLM API (Anthropic Claude) and a simple HTML/CSS/JS website**, packaged with **Docker**.

**Live demo:** `[add your link here]`  
**Code:** `[add your GitHub link here]`

---

## How it works

```
 PDF upload ──► extract text (pypdf, per page)
                    │
                    ▼
            chunk text (paragraph/sentence aware, with overlap)
                    │
                    ▼
        embed chunks (MiniLM, built into ChromaDB) ──► ChromaDB (persistent, cosine)

 Question ──► embed ──► vector search (top-k, min similarity) ──► build prompt with numbered passages
                                                                         │
                                                                         ▼
                                                     LLM answers using only those passages and cites [1], [2]…
                                                                         │
                                                                         ▼
                                                 Website shows the answer + clickable source passages
```

## Features

- Upload one or many PDFs by drag and drop
- Ask questions across all documents, or tick specific documents to limit the search
- Answers cite sources like `[1]`; click a number to see the exact passage, file name, page and match score
- Says "I could not find it" instead of guessing when the documents do not contain the answer
- Remove documents from the library at any time
- Data persists between restarts (ChromaDB on disk)
- Evaluation script to tune chunk size, overlap and top-k on your own test questions
- Works without an API key in a limited mode (shows the closest passages only)

## Tech stack

| Part | Tool |
|---|---|
| Backend API | FastAPI + Uvicorn |
| Vector database | ChromaDB (persistent, cosine similarity) |
| Embeddings | all-MiniLM-L6-v2 (ChromaDB default, runs locally, no key needed) |
| PDF parsing | pypdf |
| LLM | Anthropic API (model set in `.env`) |
| Frontend | Plain HTML, CSS, JavaScript (Fraunces + Manrope fonts) |
| Deployment | Docker, docker-compose |

## Project structure

```
rag-chatbot/
├── app/
│   ├── main.py          # FastAPI routes + serves the website
│   ├── rag.py           # chunking, ChromaDB, retrieval, LLM call
│   ├── config.py        # settings from .env
│   └── static/          # website: index.html, style.css, app.js
├── eval/
│   ├── evaluate.py      # retrieval tuning / test-question scoring
│   └── questions.example.json
├── data/                # ChromaDB files are stored here
├── Dockerfile
├── docker-compose.yml
├── requirements.txt
├── .env.example
└── README.md
```

## Quick start

### 1. Get an API key
Create a key in the Anthropic Console: https://console.anthropic.com

### 2. Configure
```bash
cp .env.example .env        # Windows: copy .env.example .env
# open .env and set ANTHROPIC_API_KEY=...
```

### 3a. Run with Docker (recommended)
```bash
docker compose up --build
```
Open **http://localhost:8000**

### 3b. Run without Docker
Requires Python 3.10+.
```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
Open **http://localhost:8000**. The first upload downloads the small embedding model (about 80 MB) once.

### 4. Use it
1. Drop one or more PDFs on the left.
2. Type a question and press Enter.
3. Click a citation number to jump to the passage that supports the answer.

## Configuration (`.env`)

| Variable | Default | What it does |
|---|---|---|
| `ANTHROPIC_API_KEY` | (empty) | Your API key |
| `ANTHROPIC_MODEL` | `claude-sonnet-5-5` | Which model writes the answers |
| `CHUNK_SIZE` | 800 | Max characters per chunk |
| `CHUNK_OVERLAP` | 120 | Characters shared between neighbouring chunks |
| `TOP_K` | 4 | Passages sent to the LLM per question |
| `MIN_SCORE` | 0.15 | Drop passages less similar than this (0 to 1) |
| `MAX_UPLOAD_MB` | 25 | Per-file upload limit |
| `DATA_DIR` | `./data` | Where ChromaDB stores data |

## Tuning and evaluation

This is where you get the numbers for your resume.

1. Pick a PDF and write 15 to 30 questions whose answers you know. For each, list text that must appear in the correct passage:
   ```json
   [
     {"question": "What is the refund period?", "must_contain": ["30 days"]},
     {"question": "Who wrote the report?",      "must_contain": ["Jane Doe"]}
   ]
   ```
   Save it as `eval/questions.json` (see `eval/questions.example.json`).

2. Run the grid search:
   ```bash
   python -m eval.evaluate --pdf path/to/your.pdf --questions eval/questions.json
   ```
   Output is a table of chunk size, overlap and top-k with **hit@1**, **hit@k** (answer passage was retrieved) and **MRR**.

3. Copy the best settings it prints into `.env`.

4. Fill the placeholder in the resume bullet below, for example:
   *"improved retrieval hit rate from 62% to 87% on 25 test questions."*
   Run once with the defaults (baseline) and once with the tuned settings to get both numbers.

## API

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Status and whether an API key is set |
| GET | `/api/documents` | List uploaded documents |
| POST | `/api/upload` | Upload PDFs (`multipart/form-data`, field `files`) |
| DELETE | `/api/documents/{doc_id}` | Remove a document |
| POST | `/api/ask` | `{"question": "...", "doc_ids": ["..."]}` returns `{answer, sources[]}` |

Interactive docs: http://localhost:8000/docs

## Deploying a live demo

Any host that runs Docker works (Render, Railway, Fly.io, a VPS).
- Set `ANTHROPIC_API_KEY` as a secret environment variable on the host. Never commit `.env`.
- Mount a persistent disk at `/srv/data` if you want uploads to survive redeploys.
- For a public demo, consider lowering `MAX_UPLOAD_MB` and adding a login or rate limit, since each question costs API credits.

## Troubleshooting

| Problem | Fix |
|---|---|
| "No text found" on upload | The PDF is scanned images. Run OCR first (for example `ocrmypdf`). |
| Answers show only passages | `ANTHROPIC_API_KEY` is missing in `.env`. Restart after adding it. |
| "The language model request failed" | Check the key, the model name, and your API credit balance. |
| First upload is slow without Docker | The embedding model is downloading once. |
| Port 8000 is busy | Change the port mapping in `docker-compose.yml` (for example `"8080:8000"`). |

## Resume bullets

**Document Q&A Chatbot (RAG)** | Python, LLM API, ChromaDB, FastAPI, Docker
- Built a RAG-based chatbot that answers questions from uploaded PDFs using embeddings, vector search and an LLM API, with source citations (file and page).
- Implemented document chunking and retrieval tuning, improving answer relevance on **[X]** test questions (use the numbers from `eval/evaluate.py`).
- Deployed with Docker; code on GitHub with full README and live demo: **[link]**.

## License

MIT. Use it, change it, learn from it.
