import Papa from 'papaparse';
import type { Product } from '../types';

export const REQUIRED_COLUMNS = ['item_name', 'price'] as const;
export const OPTIONAL_COLUMNS = ['description', 'availability'] as const;

export interface CsvParseResult {
  products: Product[];
  errors: string[];
}

/**
 * Parses and validates a catalog CSV. The whole file is rejected if any row is
 * invalid, so the chatbot never works from a half-loaded catalog.
 */
export function parseProductsCsv(text: string): CsvParseResult {
  if (!text.trim()) return { products: [], errors: ['The file is empty.'] };

  const parsed = Papa.parse<Record<string, string>>(text.trim(), {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (h) => h.trim().toLowerCase().replace(/\s+/g, '_'),
  });

  const fields = parsed.meta.fields ?? [];
  const missing = REQUIRED_COLUMNS.filter((c) => !fields.includes(c));
  if (missing.length) {
    return { products: [], errors: [`Missing required column(s): ${missing.join(', ')}. Expected: item_name, price, description, availability.`] };
  }

  const errors: string[] = [];
  const products: Product[] = [];
  const seen = new Set<string>();

  parsed.data.forEach((row, i) => {
    const line = i + 2; // +1 header, +1 for 1-based
    const name = (row.item_name ?? '').trim();
    const rawPrice = (row.price ?? '').replace(/[,\s]/g, '').replace(/^(rs\.?|pkr|\$)/i, '');
    const price = Number(rawPrice);

    if (!name) return void errors.push(`Row ${line}: item_name is empty.`);
    if (rawPrice === '' || !Number.isFinite(price) || price < 0) {
      return void errors.push(`Row ${line}: price "${row.price ?? ''}" is not a valid number.`);
    }
    if (seen.has(name.toLowerCase())) return void errors.push(`Row ${line}: duplicate item "${name}".`);
    seen.add(name.toLowerCase());

    products.push({
      item_name: name,
      price,
      description: row.description?.trim() || undefined,
      availability: row.availability?.trim() || undefined,
    });
  });

  if (!products.length && !errors.length) errors.push('The file has no product rows.');
  return errors.length ? { products: [], errors } : { products, errors };
}
