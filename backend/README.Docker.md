# Running the backend with Docker

You need Docker with Compose 2.24 or later. Get the data and model first with `dvc pull -r partage` (see the [ML documentation](../docs/ML.md)), then run these from the `backend/` folder.

| Task | Command |
|---|---|
| Start everything (database, migrations, model, API) | `docker compose up --build` |
| Start in the background | `docker compose up --build -d --wait` |
| Follow the API logs | `docker compose logs -f server` |
| Retrain the model, then reload the API | `docker compose exec server python -m app.ml.pipeline` then `docker compose restart server` |
| Run one command in the API container | `docker compose exec server <command>` |
| Stop | `docker compose down` |
| Stop and delete the database | `docker compose down -v` |

The API is at http://localhost:8000 and its documentation at http://localhost:8000/docs.

The drift dashboard (Evidently) is at http://localhost:8001. It fills up each time `POST /admin/monitoring/run` succeeds.

No `.env` file is needed. Authentication is off by default and the port is only open to your machine. To change a setting (for example `AUTH_DISABLED=false` or the SMTP account), put it in `backend/.env`.

A model retrained inside the container is kept until the container is recreated; after that, the model built into the image is used again.
