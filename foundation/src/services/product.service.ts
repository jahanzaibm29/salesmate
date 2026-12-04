import type { Product, SearchResult } from '../types';

/** Words that carry no product meaning. */
const STOP_WORDS = new Set(
  ('a an the is are am was were be been do does did you your yours i me my we our us they it its this that these those ' +
    'to of for and or in on at by with from about as can could would will should shall may might must please pls plz ' +
    'any some there here how much many what which who whom when where why if then than so just also too very really ' +
    'hi hello hey salam thanks thank ok okay yes no not bye good morning evening afternoon right now today currently').split(' '),
);

/** Shopping intents: they shape the question but never name a product. */
const INTENT_WORDS = new Set(
  ('menu list all sell selling sold have has got offer offering available availability product item thing stuff stock ' +
    'recommend recommendation suggest suggestion best cheap cheaper cheapest expensive costly premium lowest highest price ' +
    'pricing cost rate rs pkr compare comparison difference between versus vs buy purchase order want need like get sale deal ' +
    'popular option show tell know give find look looking search catalog catalogue range type kind variety other else more ' +
    'one two both every each total budget under below above over less shop store').split(' '),
);

/** Light stemming so "pizzas"/"pizza" and "batteries"/"battery" match. */
export function normalize(word: string): string {
  let w = word.toLowerCase();
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
  if (/(ches|shes|xes|sses)$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  return w;
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map(normalize);
}

function sortFor(tokens: string[]): SearchResult['sort'] {
  if (tokens.some((t) => ['cheap', 'cheaper', 'cheapest', 'lowest', 'budget', 'affordable'].includes(t))) return 'asc';
  if (tokens.some((t) => ['expensive', 'costly', 'premium', 'highest', 'luxury'].includes(t))) return 'desc';
  return undefined;
}

function applySort(products: Product[], sort: SearchResult['sort']): Product[] {
  if (!sort) return products;
  return [...products].sort((a, b) => (sort === 'asc' ? a.price - b.price : b.price - a.price));
}

/**
 * Deterministic catalog search. The LLM only ever sees what this returns,
 * so names, prices and availability always come from the CSV.
 */
export function searchProducts(question: string, products: Product[], domainTerms: string[] = [], limit = 8): SearchResult {
  const tokens = tokenize(question);
  const domain = new Set(domainTerms.flatMap(tokenize));
  const sort = sortFor(tokens);
  const keywords = [...new Set(tokens)].filter(
    (t) => t.length > 1 && !/^\d+$/.test(t) && !STOP_WORDS.has(t) && !INTENT_WORDS.has(t),
  );

  // Pure browsing question ("what do you sell?", "hi"): the whole catalog is relevant.
  if (keywords.length === 0) {
    return { kind: 'browse', products: applySort(products, sort).slice(0, 25), unmatchedTerms: [], sort };
  }

  const matched = new Set<string>();
  const scored = products
    .map((p) => {
      const nameTokens = tokenize(p.item_name);
      const allTokens = new Set([...nameTokens, ...tokenize(p.description ?? '')]);
      let score = 0;
      for (const k of keywords) {
        if (nameTokens.includes(k)) score += 3;
        else if (allTokens.has(k)) score += 1;
        else if (k.length >= 4 && nameTokens.some((t) => t.length >= 4 && (t.startsWith(k) || k.startsWith(t)))) score += 1;
        else continue;
        matched.add(k);
      }
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  const unmatchedTerms = keywords.filter((k) => !matched.has(k) && !domain.has(k));

  if (scored.length === 0) {
    // Only words describing the business itself ("what auto parts...") -> browse.
    if (unmatchedTerms.length === 0) {
      return { kind: 'browse', products: applySort(products, sort).slice(0, 25), unmatchedTerms: [], sort };
    }
    return { kind: 'not_found', products: [], unmatchedTerms, sort };
  }

  // Keep only the strongest matches: "BBQ pizza" should not drag in every pizza.
  const cutoff = scored[0].score * 0.6;
  const best = scored.filter((x) => x.score >= cutoff).map((x) => x.p);
  return { kind: 'match', products: applySort(best, sort).slice(0, limit), unmatchedTerms, sort };
}
