---
inclusion: always
---
# Tech rules

- TypeScript (strict) + React + Vite + Tailwind CSS v4.
- AI runs locally in the browser: WebLLM + Llama 3.2 1B Instruct (4-bit, q4f16 / q4f32 fallback) on WebGPU.
- NEVER add external AI APIs (OpenAI, Gemini, Claude, etc.), backends, vector databases or fine-tuning.
- CSV parsing with PapaParse. Catalog persisted in IndexedDB.
- Product search is deterministic text matching. The LLM only receives rows the search returned,
  and "not found" replies are produced by code, not by the model.
- Keep it simple: no new dependencies unless clearly required for the MVP.
