import type { Product } from '../types';
import { formatPrice, isInStock } from '../utils/format';

export function AvailabilityBadge({ value }: { value?: string }) {
  const inStock = isInStock(value);
  if (!value) return <span className="text-slate-400">—</span>;
  const cls =
    inStock === true ? 'bg-emerald-100 text-emerald-700' : inStock === false ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600';
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{value}</span>;
}

export function ProductTable({ products, currency }: { products: Product[]; currency: string }) {
  return (
    <div className="max-h-96 overflow-auto rounded-xl border border-slate-200">
      <table className="w-full text-left text-sm">
        <thead className="sticky top-0 bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-2">Item</th>
            <th className="px-4 py-2">Price</th>
            <th className="px-4 py-2">Description</th>
            <th className="px-4 py-2">Availability</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {products.map((p) => (
            <tr key={p.item_name} className="bg-white">
              <td className="px-4 py-2 font-medium text-slate-800">{p.item_name}</td>
              <td className="px-4 py-2 whitespace-nowrap">{formatPrice(p.price, currency)}</td>
              <td className="px-4 py-2 text-slate-500">{p.description ?? '—'}</td>
              <td className="px-4 py-2">
                <AvailabilityBadge value={p.availability} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
