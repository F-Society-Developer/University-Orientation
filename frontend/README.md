# Frontend

Site de l'estimation du prix d'une voiture d'occasion (Next.js, Tailwind CSS).

<<<<<<< HEAD
Utiliser Node 24.20.0, indiqué dans `.nvmrc`. Avec Node 22.16.0, `npm run dev` échoue
(« Cannot find module 'next/dist/...' »).

```bash
nvm install        # lit .nvmrc
=======
Node 20.9 ou plus récent est nécessaire :

```bash
nvm use 22
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
npm ci
npm run dev        # http://localhost:3000
```

<<<<<<< HEAD
Le formulaire `/estimer` appelle le backend, attendu sur `http://127.0.0.1:8000`.
Réglages dans `frontend/.env.local` (jamais dans git) :

```
API_URL=http://127.0.0.1:8000
GUEST_EMAIL=visiteur@example.com
GUEST_PASSWORD=...
```

`GUEST_*` est le compte partagé utilisé par « Essayer sans compte ». C'est un compte
ordinaire (rôle `user`), à créer une fois avec un compte admin du backend :
`POST /admin/users`, puis `POST /admin/users/{id}/verify-email`. Laisser
`AUTH_DISABLED=false` dans `backend/.env` : avec `true`, tout le monde est admin.

L'inscription envoie un code par e-mail : elle demande de vrais réglages `SMTP_*`
dans `backend/.env`.

- `src/app/page.tsx` : landing
- `src/app/estimer/`, `src/components/estimate/` : formulaire d'estimation
- `src/app/historique/`, `src/components/history/` : estimations du compte connecté
- `src/app/connexion/`, `src/app/inscription/`, `src/components/account/` : comptes
- `src/app/mentions-legales/`, `src/app/confidentialite/`, `src/app/conditions/` : textes légaux ; équipe, contact et hébergeur se complètent dans `src/data/legal.ts`
- `src/app/api/` : relais vers le backend (catalogue, estimations, comptes) et cookie de session
- `src/lib/api.ts` : appels au backend
- `src/hooks/` : requêtes et mutations TanStack Query (`useCatalog`, `useEstimates`, `useAccount`) et logique des formulaires
- `src/types/` : types des données (`api.ts`) et des composants (`components.ts`)
=======
- `src/app/page.tsx` : landing
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
- `src/components/landing/` : sections du landing
- `src/lib/site.ts` : nom du site et liens
- `src/data/estimates.json` : prix de la démo, calculés à l'avance avec le modèle de `Car-Price-Prediction`. À recalculer si le modèle change.
