# Frontend

Site de l'estimation du prix d'une voiture d'occasion (Next.js, Tailwind CSS).

Utiliser Node 24.20.0, indiqué dans `.nvmrc`. Avec Node 22.16.0, `npm run dev` échoue
(« Cannot find module 'next/dist/...' »).

```bash
nvm install        # lit .nvmrc
npm ci
npm run dev        # http://localhost:3000
```

- `src/app/page.tsx` : landing
- `src/components/landing/` : sections du landing
- `src/lib/site.ts` : nom du site et liens
- `src/data/estimates.json` : prix de la démo, calculés à l'avance avec le modèle de `Car-Price-Prediction`. À recalculer si le modèle change.
