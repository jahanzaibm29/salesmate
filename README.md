# SalesMate: Your Business. Your AI Salesman.

**Kiroween 2026 · Skeleton Crew category**

SalesMate is a reusable AI salesman template. A shopkeeper uploads a CSV of products, and customers
chat with an AI that answers **only from that catalog**. The model (Llama 3.2 1B Instruct, 4-bit) runs
**entirely in the browser** with WebLLM + WebGPU: no AI API, no backend, no subscription.

One foundation → three apps (editions):

| App | Folder | Edition |
|---|---|---|
| 🛍️ General SalesMate | `apps/general-salesmate` | General Edition: any business |
| 🍕 Pizza SalesMate | `apps/pizza-salesmate` | Restaurant Edition |
| 🔧 Auto Parts SalesMate | `apps/auto-parts-salesmate` | Auto Parts Edition |

Each app is only a small `business.config.ts` (edition, logo, colour, currency, hints). All logic lives in `foundation/`.


## Shopkeeper flow

1. Enter your **business name** and **tagline**.
2. Click **Download CSV template**, fill in your products, then **Upload CSV**.
3. Click **Open customer chat**. Sample questions are generated from your catalog.
4. **Reset business** (click twice) erases the name, tagline, catalog and chat memory. The downloaded AI model is kept.

Example catalogs for testing are in [`examples/`](examples/) (`pizza-menu.csv`, `auto-parts.csv`).

## Run it

Requirements: Node 20+, desktop Chrome or Edge with WebGPU.

```bash
npm install
npm run dev:pizza   # http://localhost:5173
npm run dev:auto    # http://localhost:5174
npm run dev:general # http://localhost:5175
npm run build       # builds all three apps
```

The first visit downloads the model (~0.9 GB) and caches it. Later visits load from the browser cache.

## CSV format

```csv
item_name,price,description,availability
Cheese Pizza,1000,Classic cheese pizza,In Stock
```

`item_name` and `price` are required. The whole file is rejected if a column is missing, a price isn't a
number, or an item is empty or duplicated.

## How answers stay honest

1. **Search first.** `product.service.ts` tokenizes and stems the question, ignores stop and intent words,
   and scores catalog rows (deterministic text matching, no vector DB).
2. **Not found → code answers.** If the customer asks about something not in the CSV (or off-topic, like
   pizza on the auto-parts bot), the app replies with a fixed "not in our catalog" message. The LLM is never asked.
3. **Found → grounded LLM.** Only the matching rows plus strict rules go to the model. Unmatched keywords
   ("Hawaiian pizza") are flagged as *not listed*.
4. **Verified cards.** Product name, price and availability are shown as cards rendered straight from the CSV.

## Make your own business bot

```bash
cp -r apps/pizza-salesmate apps/my-shop
# edit apps/my-shop/src/business.config.ts (id, edition, logo, colour)
# rename "name" in apps/my-shop/package.json, then: npm install && npm run dev -w apps/my-shop
```

## Structure

```
foundation/src/
  components/  SalesMateApp, SetupScreen, ChatScreen, ProductTable, ModelStatusBar
  hooks/       useModel, useCatalog, useChat
  services/    ai, csv, product (search), prompt, storage (IndexedDB)
apps/pizza-salesmate/        business.config.ts (Restaurant Edition)
apps/auto-parts-salesmate/   business.config.ts (Auto Parts Edition)
examples/    sample CSV catalogs
.kiro/       specs, steering, hooks
```

## License

MIT
