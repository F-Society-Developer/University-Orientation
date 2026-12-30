[Overview](../README.md) · [Architecture](ARCHITECTURE.md) · [Backend](BACKEND.md) · [API](API.md) · [Frontend](FRONTEND.md) · [ML](ML.md) · [Monitoring](MONITORING.md) · [Deployment](DEPLOYMENT.md) · [OCR](OCR.md)

# Deployment

## CI (`.github/workflows/ci.yml`)

| Job | Steps |
|---|---|
| `backend` | Lint, train, migrations, tests |
| `frontend` | Lint, build |
| `docker` | Start Compose, check the model; on `develop`, publish `ghcr.io/<owner>/<repository>-backend` |

The `docker` job does not wait for the other jobs, so an image can be published while tests fail.

## Backend

Run the published image with PostgreSQL and the [variables](BACKEND.md#configuration). On start it applies migrations and registers the model built into the image.

- Set real secrets and keep `AUTH_DISABLED` off.
- The image name follows the repository name: update the host after a rename.
- A model retrained inside a container is lost when the container is recreated.

## Frontend

Any Next.js host. Set `API_URL` and, for guest estimates, `GUEST_*`. See [Frontend](FRONTEND.md).

## Evidently UI

Second service from the backend image, with the command:

```bash
evidently ui --workspace /app/workspace --host 0.0.0.0 --port 8001
```

See [Monitoring](MONITORING.md) for access and storage.
