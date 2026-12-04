---
inclusion: always
---
# Structure rules

- `foundation/` is the shared package `@salesmate/foundation`. It contains ALL logic:
  components, hooks, services (csv, storage, product search, prompt, ai), types, utils.
- `foundation/` must contain NO business-specific words, data or logic (no "pizza", no "auto parts").
- `apps/<name>/` contains only: `business.config.ts` (AppConfig: edition, logo, colour, currency, hints),
  `index.html`, `main.tsx`, `index.css`, `vite.config.ts`. Business data (name, tagline, CSV) is entered
  by the shopkeeper at runtime, never hardcoded.
- Reuse shared components; never duplicate AI, CSV or chat logic inside an app.
