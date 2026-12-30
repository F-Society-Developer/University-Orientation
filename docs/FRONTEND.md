[Overview](../README.md) · [Architecture](ARCHITECTURE.md) · [Backend](BACKEND.md) · [API](API.md) · [Frontend](FRONTEND.md) · [ML](ML.md) · [Monitoring](MONITORING.md) · [Deployment](DEPLOYMENT.md) · [OCR](OCR.md)

# Frontend

Next.js, Tailwind CSS, TanStack Query. The interface is in French. Setup: [frontend/README.md](../frontend/README.md).

## Pages

| Path | Page |
|---|---|
| `/` | Landing |
| `/estimer` | Estimate form, with or without an account |
| `/connexion`, `/inscription` | Log in, register |
| `/compte`, `/historique` | Client space |
| `/admin` | Overview (admins only) |
| `/admin/comptes`, `/admin/modeles`, `/admin/surveillance`, `/admin/journal` | Users, models, monitoring, audit |
| `/mentions-legales`, `/confidentialite`, `/conditions` | Legal |

## Backend access

The browser only calls `src/app/api/[...path]/route.ts`, which forwards to the [API](API.md) and keeps the token in an HTTP-only cookie.

| Variable | Purpose |
|---|---|
| `API_URL` | Backend address |
| `GUEST_EMAIL`, `GUEST_PASSWORD` | Shared account for estimates without login (role `user`) |
