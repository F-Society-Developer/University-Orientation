# Frontend

Site de l'estimation du prix d'une voiture d'occasion (Next.js, Tailwind CSS).

Node 20.9 ou plus récent est nécessaire :

```bash
nvm use 22
npm ci
npm run dev        # http://localhost:3000
```

- `src/app/page.tsx` : landing
- `src/components/landing/` : sections du landing
- `src/lib/site.ts` : nom du site et liens
- `src/data/estimates.json` : prix de la démo, calculés à l'avance avec le modèle de `Car-Price-Prediction`. À recalculer si le modèle change.
