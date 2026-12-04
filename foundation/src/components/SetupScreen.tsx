import { useEffect, useRef, useState, type DragEvent } from 'react';
import type { BusinessConfig } from '../types';
import type { CatalogState } from '../hooks/useCatalog';
import type { ProfileState } from '../hooks/useProfile';
import { downloadCsvTemplate } from '../utils/template';
import { ProductTable } from './ProductTable';

interface Props {
  config: BusinessConfig;
  catalog: CatalogState;
  profile: ProfileState;
  canChat: boolean;
  onOpenChat: () => void;
  onReset: () => Promise<void>;
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="mb-3 flex items-center gap-2 font-semibold text-slate-800">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent)] text-xs text-white">{n}</span>
        {title}
      </h3>
      {children}
    </section>
  );
}

export function SetupScreen({ config, catalog, profile, canChat, onOpenChat, onReset }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // The reset button needs a second click within 4 s to fire.
  useEffect(() => {
    if (!confirmReset) return;
    const t = setTimeout(() => setConfirmReset(false), 4000);
    return () => clearTimeout(t);
  }, [confirmReset]);

  const handle = async (file?: File) => {
    if (!file) return;
    setSaved(await catalog.upload(file));
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    void handle(e.dataTransfer.files[0]);
  };

  const field = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-[var(--accent)]';

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-800">Set up your business</h2>
          <p className="text-sm text-slate-500">Add your name and products. SalesMate answers customers using only this information.</p>
        </div>
        <button
          onClick={() => (confirmReset ? void onReset().then(() => (setConfirmReset(false), setSaved(false))) : setConfirmReset(true))}
          className={`rounded-lg border px-3 py-2 text-sm ${
            confirmReset ? 'border-red-600 bg-red-600 text-white' : 'border-red-200 text-red-600 hover:bg-red-50'
          }`}
        >
          {confirmReset ? 'Click again to erase everything' : 'Reset business'}
        </button>
      </div>

      <Step n={1} title="Business details">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm">
            <span className="font-medium text-slate-700">Business name *</span>
            <input value={profile.name} onChange={(e) => profile.update({ name: e.target.value })} placeholder={config.namePlaceholder} className={field} />
          </label>
          <label className="text-sm">
            <span className="font-medium text-slate-700">Tagline</span>
            <input
              value={profile.description}
              onChange={(e) => profile.update({ description: e.target.value })}
              placeholder={config.taglinePlaceholder}
              className={field}
            />
          </label>
        </div>
      </Step>

      <Step n={2} title="Products (CSV)">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition ${
            dragging ? 'border-[var(--accent)] bg-[var(--accent)]/5' : 'border-slate-300'
          }`}
        >
          <div className="text-3xl">📄</div>
          <p className="mt-2 font-medium text-slate-700">Drag & drop your products CSV here</p>
          <p className="text-xs text-slate-500">Columns: item_name, price (required) · description, availability (optional)</p>
          <input
            ref={input}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              void handle(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button onClick={() => input.current?.click()} className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white shadow hover:opacity-90">
              Upload CSV
            </button>
            <button onClick={() => downloadCsvTemplate()} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50">
              ⬇ Download CSV template
            </button>
          </div>
        </div>

        {catalog.errors.length > 0 && (
          <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <p className="font-medium">This file was not loaded:</p>
            <ul className="mt-1 list-disc pl-5">
              {catalog.errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-4 space-y-3">
          <p className="text-sm text-slate-500">
            File: <span className="font-medium text-slate-700">{catalog.fileName || 'none yet'}</span>
            {saved && <span className="ml-2 text-emerald-600">✓ saved</span>} · Products loaded:{' '}
            <span className="font-semibold text-slate-800">{catalog.products.length}</span>
          </p>
          {catalog.loading ? (
            <p className="text-sm text-slate-400">Loading…</p>
          ) : catalog.products.length > 0 ? (
            <ProductTable products={catalog.products} currency={config.currency} />
          ) : null}
        </div>
      </Step>

      <div className="flex items-center justify-end gap-3">
        {!canChat && <p className="text-sm text-slate-400">Add a business name and upload a CSV to start.</p>}
        <button
          disabled={!canChat}
          onClick={onOpenChat}
          className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow hover:bg-slate-700 disabled:opacity-40"
        >
          Open customer chat →
        </button>
      </div>
    </div>
  );
}
