# Fast And Curious

Used-car price estimation: website, API, model, CI and monitoring. Academic project.

## Repository

| Folder | Content |
|---|---|
| [`frontend/`](frontend/) | Next.js website |
| [`backend/`](backend/) | FastAPI API and PostgreSQL |
| [`Car-Price-Prediction/`](Car-Price-Prediction/) | Data and model training |
| [`Ocr/`](Ocr/) | Transcript extraction (separate) |
| [`docs/`](docs/) | Documentation |

## Quick start

```bash
cd backend && docker compose up --build   # API: http://localhost:8000/docs
```

```bash
cd frontend && npm ci && npm run dev      # site: http://localhost:3000
```

Frontend settings: [frontend/README.md](frontend/README.md).
