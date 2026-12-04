import type { Product } from '../types';

export interface StoredCatalog {
  products: Product[];
  fileName: string;
  updatedAt: number;
}

const DB_NAME = 'salesmate';
const STORE = 'catalogs';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const req = fn(db.transaction(STORE, mode).objectStore(STORE));
        req.onsuccess = () => resolve(req.result as T);
        req.onerror = () => reject(req.error);
      }),
  );
}

export const loadCatalog = (businessId: string) =>
  run<StoredCatalog | undefined>('readonly', (s) => s.get(businessId));

export const saveCatalog = (businessId: string, catalog: StoredCatalog) =>
  run<IDBValidKey>('readwrite', (s) => s.put(catalog, businessId)).then(() => undefined);

export const clearCatalog = (businessId: string) =>
  run<undefined>('readwrite', (s) => s.delete(businessId));
