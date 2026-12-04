# Design

```
apps/pizza-salesmate ─┐                      ┌─ services/csv.service.ts      (PapaParse + validation)
                      ├─ <SalesMateApp config>├─ services/storage.service.ts  (IndexedDB per business id)
apps/auto-parts ──────┘   (foundation)        ├─ services/product.service.ts  (tokenize, stem, score, not_found)
                                              ├─ services/prompt.service.ts   (system prompt, notFoundReply)
                                              └─ services/ai.service.ts       (WebLLM engine, streaming)
```

## Answer pipeline
1. `searchProducts(question, catalog, config.domainTerms)` returns `match | browse | not_found`.
   - Stop words and shopping-intent words are ignored; remaining keywords are stemmed and scored
     (name hit = 3, description hit = 1, prefix hit = 1). Weak matches below 60% of the best are dropped.
   - No keywords → `browse` (whole catalog). Only domain words (e.g. "auto parts") → `browse`.
   - Keywords but no hits → `not_found`.
2. `not_found` → `notFoundReply()` (deterministic text). Otherwise `buildMessages()` creates a short
   system prompt (rules + CATALOG lines + NOTES for unmatched terms / price sort) and the last 6 turns.
3. `streamReply()` streams tokens from WebLLM (temperature 0.2, max 220 tokens).

## Config contract (`BusinessConfig`)
id, name, description, currency, welcomeMessage, logo, accentColor, defaultCsvUrl, domainTerms, sampleQuestions.
