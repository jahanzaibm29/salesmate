import type { AppConfig } from '@salesmate/foundation';

/** General edition: any business. The shopkeeper adds the name, tagline and product CSV in the app. */
export const appConfig: AppConfig = {
  id: 'general',
  edition: 'General Edition',
  logo: '🛍️',
  accentColor: '#059669',
  currency: 'Rs.',
  namePlaceholder: 'e.g. Ali Clothing, City Pharmacy, Sweet Bakery',
  taglinePlaceholder: 'e.g. Quality products at fair prices',
};
