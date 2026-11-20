# Digital Ace

AI-powered student support and learning companion — KIET University, **MSE-2** capstone, Section A.

![Dashboard](test/screenshots/dashboard.png)

## Run

Open `index.html` in a browser. No build step, no backend, no CDN calls.

Optional local server: `npx serve .` then open the printed URL.

## What's inside

- Dashboard, AI Mentor, Resources Vault, 7-step Project Journey, Metrics, Project Guide, Team
- Self-hosted fonts and icons; light/dark theme; demo session stored in `localStorage` for 24 hours
- AI Mentor answers from a scripted knowledge base; an optional OpenRouter key can be added in-app for live replies (stored in the browser only, capped at 3 calls, with scripted fallback)

## Tests

```bash
node --test test/self-check.mjs   # static structure and asset checks
node test/smoke.mjs               # headless Chrome end-to-end flow
```

Screenshots are in `test/screenshots/`.
