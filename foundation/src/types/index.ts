/** One row of the shopkeeper's CSV catalog. */
export interface Product {
  item_name: string;
  price: number;
  description?: string;
  availability?: string;
}

/** Static settings of one SalesMate app (edition). No business data lives here. */
export interface AppConfig {
  /** Stable id used as the storage key for this app's business. */
  id: string;
  /** Edition label shown in the header, e.g. "Restaurant Edition". */
  edition: string;
  /** Emoji used as the logo mark. */
  logo: string;
  /** Accent colour (any CSS colour). */
  accentColor: string;
  /** Currency label shown before prices, e.g. "Rs.". */
  currency: string;
  /** Placeholder hints for the setup form. */
  namePlaceholder: string;
  taglinePlaceholder: string;
}

/** Runtime business identity: app settings + what the shopkeeper entered. */
export interface BusinessConfig extends AppConfig {
  name: string;
  description: string;
  welcomeMessage: string;
  /** Words describing the business as a whole (from name + tagline); never count as missing items. */
  domainTerms: string[];
  /** Example questions generated from the uploaded catalog. */
  sampleQuestions: string[];
}

export type Role = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  /** Catalog rows the answer was grounded on, shown as verified cards. */
  products?: Product[];
  error?: boolean;
}

export type SearchKind = 'match' | 'browse' | 'not_found';

export interface SearchResult {
  kind: SearchKind;
  products: Product[];
  /** Customer keywords that matched nothing in the catalog. */
  unmatchedTerms: string[];
  sort?: 'asc' | 'desc';
}
