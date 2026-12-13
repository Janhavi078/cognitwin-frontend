# CogniTwin (demo frontend)

Privacy-preserving, multimodal, longitudinal cognitive health monitoring. **Non-diagnostic.**
React + Vite + TypeScript + Tailwind + React Router + Recharts + Lucide + vite-plugin-pwa.

## Run locally

```bash
npm install
npm run dev          # http://localhost:5173
```

Production build and PWA install test (the service worker only runs in the production build):

```bash
npm run build
npm run preview      # http://localhost:4173
```

## Demo script

1. Landing page -> **Try demo mode** (or Auth -> *Demo: Individual*).
2. Dashboard: CDI trend, modality cards, history.
3. **Start assessment** -> run all four tasks (Speech, Memory, Drawing, Reaction). Each result is saved and appears in Dashboard, Insights and History.
4. Insights: baseline comparison and trends.
5. Log out -> Auth -> *Demo: Clinician* -> patient list -> patient detail (overview, trends, history).
6. Settings -> install as PWA, **Reset demo data** to start fresh.

## Structure

```
src/
  pages/        route-level screens (Landing, Auth, Onboarding, Dashboard, Insights, History, Settings, assess/, clinician/)
  components/   shared UI, charts, layout, assessments/ (the four tasks)
  hooks/        useAuth, useAssessments, useToast
  services/     api.ts (mock API layer), scoring.ts (demo maths), storage.ts (LocalStorage)
  data/         seeded demo data, modality metadata
  types/        shared TypeScript types
```

## Demo vs real analysis

- All scores come from `services/scoring.ts`: simple, transparent arithmetic on the captured features. They are **not** AI output and **not** clinical scores. The UI labels them accordingly.
- Seeded history is generated deterministically in `data/seed.ts`.
- The Speech task does not record audio. Features are simulated to show the result flow.

## Connecting Spring Boot later

Only `src/services/api.ts` needs to change. Replace each mock method with an authenticated `fetch` to `${API_BASE}` (set `VITE_API_BASE`). The frontend must never call the Python AI engine directly, and no API keys or secrets belong in frontend code.
