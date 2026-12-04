import type { AppConfig } from '@salesmate/foundation';

/** Restaurant edition. The shopkeeper adds the business name, tagline and menu CSV in the app. */
export const appConfig: AppConfig = {
  id: 'restaurant',
  edition: 'Restaurant Edition',
  logo: '🍕',
  accentColor: '#dc2626',
  currency: 'Rs.',
  namePlaceholder: "e.g. Mario's Pizzeria",
  taglinePlaceholder: 'e.g. Hot pizzas, fast delivery',
};
