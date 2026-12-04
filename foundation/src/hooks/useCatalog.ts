import { useCallback, useEffect, useState } from 'react';
import type { Product } from '../types';
import { parseProductsCsv } from '../services/csv.service';
import { clearCatalog, loadCatalog, saveCatalog } from '../services/storage.service';

export interface CatalogState {
  products: Product[];
  fileName: string;
  loading: boolean;
  errors: string[];
  upload: (file: File) => Promise<boolean>;
  clear: () => Promise<void>;
}

/** The shopkeeper's catalog. Starts empty until a CSV is uploaded; persisted in IndexedDB. */
export function useCatalog(appId: string): CatalogState {
  const [products, setProducts] = useState<Product[]>([]);
  const [fileName, setFileName] = useState('');
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    loadCatalog(appId)
      .then((stored) => {
        if (stored?.products.length) {
          setProducts(stored.products);
          setFileName(stored.fileName);
        }
      })
      .catch((e) => setErrors([e instanceof Error ? e.message : String(e)]))
      .finally(() => setLoading(false));
  }, [appId]);

  const upload = useCallback(
    async (file: File) => {
      if (!file.name.toLowerCase().endsWith('.csv')) {
        setErrors(['Please upload a .csv file.']);
        return false;
      }
      const parsed = parseProductsCsv(await file.text());
      if (parsed.errors.length) {
        setErrors(parsed.errors.slice(0, 5));
        return false;
      }
      await saveCatalog(appId, { products: parsed.products, fileName: file.name, updatedAt: Date.now() });
      setProducts(parsed.products);
      setFileName(file.name);
      setErrors([]);
      return true;
    },
    [appId],
  );

  const clear = useCallback(async () => {
    await clearCatalog(appId);
    setProducts([]);
    setFileName('');
    setErrors([]);
  }, [appId]);

  return { products, fileName, loading, errors, upload, clear };
}
