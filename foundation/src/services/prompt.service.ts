import type { BusinessConfig, ChatMessage, Product, SearchResult } from '../types';
import { formatPrice } from '../utils/format';

export interface LlmMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export function productLine(p: Product, currency: string): string {
  return [
    p.item_name,
    `price: ${formatPrice(p.price, currency)}`,
    p.description ? `description: ${p.description}` : null,
    `availability: ${p.availability ?? 'not specified'}`,
  ]
    .filter(Boolean)
    .join(' | ');
}

/**
 * Reply used when the search finds nothing. It is written by the app, not the
 * model, so an off-topic or unknown item can never get an invented answer.
 */
export function notFoundReply(config: BusinessConfig, result: SearchResult, catalog: Product[]): string {
  const terms = result.unmatchedTerms.join(' ');
  const examples = catalog.slice(0, 3).map((p) => p.item_name).join(', ');
  return (
    `Sorry, I couldn't find "${terms}" in ${config.name}'s catalog. ` +
    `I'm ${config.name}'s sales assistant, so I can only help with our own products` +
    (examples ? `, such as ${examples}.` : '.') +
    ` What would you like to know about them?`
  );
}

export function buildMessages(
  config: BusinessConfig,
  result: SearchResult,
  history: ChatMessage[],
  question: string,
): LlmMessage[] {
  const notes: string[] = [];
  if (result.unmatchedTerms.length) {
    notes.push(
      `The customer mentioned "${result.unmatchedTerms.join('", "')}", which is NOT in the catalog. Say clearly that it is not listed, then offer the catalog items below.`,
    );
  }
  if (result.sort === 'asc') notes.push('Items are listed from cheapest to most expensive.');
  if (result.sort === 'desc') notes.push('Items are listed from most expensive to cheapest.');
  if (result.kind === 'browse') notes.push('This is the shop catalog. If the customer is greeting you, greet them back briefly.');

  const system = [
    `You are SalesMate, the friendly sales assistant of "${config.name}" (${config.description}).`,
    'RULES:',
    '- Use ONLY the CATALOG below. Never invent products, prices or availability.',
    '- NEVER offer discounts, deals, coupons, free items, delivery or promotions. You cannot change prices.',
    `- Prices are in ${config.currency}. Copy prices exactly as written.`,
    '- If something is not in the catalog, say it is not listed in our catalog.',
    `- If the question is not about ${config.name}'s products, politely say you can only help with this shop.`,
    '- If availability is "not specified", say you do not have availability information.',
    '- Answer in 1-3 short sentences, in a warm, professional sales tone. You may invite the customer to order.',
    '',
    'CATALOG:',
    ...result.products.map((p) => `- ${productLine(p, config.currency)}`),
    ...(notes.length ? ['', 'NOTES:', ...notes.map((n) => `- ${n}`)] : []),
  ].join('\n');

  const recent = history
    .filter((m) => !m.error)
    .slice(-6)
    .map<LlmMessage>((m) => ({ role: m.role, content: m.content }));

  return [{ role: 'system', content: system }, ...recent, { role: 'user', content: question }];
}
