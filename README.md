# Digital ACE

Frontend-only React + Vite + TypeScript + Tailwind CSS learning companion.

## Run locally

```bash
npm install
npm run dev
```

http://localhost:5173 — demo mode signs in automatically as `student@digitalace.edu` when Supabase env vars are unset. Set `VITE_USE_MOCK=false` to use a real backend.

## Scripts

- `npm run build` — type-check and production build (`dist/`)
- `npm run preview` — serve the production build
- `npm test -- --run` — Vitest suite
- `npm run lint` — ESLint

## Deploy

Vercel auto-detects Vite at the repo root; no extra Root Directory or build override is needed.
