import type { ModelState } from '../hooks/useModel';

export function ModelStatusBar({ model }: { model: ModelState }) {
  if (model.status === 'ready') {
    return (
      <div className="flex items-center gap-2 text-xs text-emerald-700">
        <span className="h-2 w-2 rounded-full bg-emerald-500" /> Local AI ready · runs on your device
      </div>
    );
  }
  if (model.status === 'error') {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
        <p className="font-medium">The AI model could not start on this device.</p>
        <p className="mt-1">{model.message}</p>
        <button onClick={model.retry} className="mt-2 rounded-md bg-red-600 px-3 py-1 text-xs font-medium text-white">
          Try again
        </button>
      </div>
    );
  }
  const pct = Math.round(model.progress * 100);
  return (
    <div className="w-full">
      <div className="flex justify-between text-xs text-slate-500">
        <span>Loading local AI (Llama 3.2 1B) · first visit downloads ~0.9 GB, then it's cached</span>
        <span>{pct}%</span>
      </div>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
        <div className="h-full bg-[var(--accent)] transition-all" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-1 truncate text-[11px] text-slate-400">{model.message}</p>
    </div>
  );
}
