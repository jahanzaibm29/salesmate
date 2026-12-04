# Requirements: SalesMate foundation + two apps

## R1 Catalog upload (shopkeeper)
- WHEN the shopkeeper uploads a .csv THEN the system SHALL parse it with columns item_name, price (required), description, availability (optional).
- IF a required column is missing, a price is not a valid number, an item name is empty/duplicated, or the file is empty THEN the system SHALL reject the whole file and show the reasons.
- WHEN a valid file is uploaded THEN the system SHALL show the file name, product count and a preview table, and persist the catalog in IndexedDB.
- The app SHALL start empty. The shopkeeper SHALL enter a business name (required) and tagline, and SHALL be able to download a generic CSV template.
- The customer chat SHALL stay locked until a name and a valid catalog exist.
- WHEN the shopkeeper confirms Reset business THEN the system SHALL erase name, tagline, catalog and chat memory, but SHALL keep the cached AI model.
- The shopkeeper SHALL be able to replace the CSV at any time.

## R2 Local AI model
- The system SHALL load Llama 3.2 1B Instruct (4-bit) with WebLLM in the browser, showing download/initialisation progress and a ready status.
- IF WebGPU or a GPU adapter is unavailable THEN the system SHALL show a clear error and a retry button.
- The model SHALL be cached by the browser and reused on later visits. No external AI API SHALL be used.

## R3 Grounded answers (customer)
- WHEN a customer asks a question THEN the system SHALL first search the catalog with deterministic text matching.
- IF nothing relevant is found THEN the system SHALL answer with a code-generated "not in our catalog" reply (no LLM call).
- ELSE the system SHALL send only the matching rows plus the business rules to the LLM and stream the answer.
- Matching products SHALL be shown as cards whose name, price and availability come from the CSV.
- Customer keywords that matched nothing SHALL be flagged to the LLM as "not listed".

## R4 Chat UI
- Business name, message list, input, send button, loading indicator, clear-conversation button, sample questions.
- Chat history is kept in memory for the session.

## R5 Skeleton Crew
- All logic lives in `foundation/`. Each app supplies only a BusinessConfig and a CSV.
- Pizza SalesMate and Auto Parts SalesMate SHALL be separate, independently runnable apps.
- Each bot SHALL refuse questions about the other business's products.
