import { useEffect, useState } from 'react';
import type { MLCEngine } from '@mlc-ai/web-llm';
import { loadEngine } from '../services/ai.service';

export type ModelStatus = 'loading' | 'ready' | 'error';

export interface ModelState {
  status: ModelStatus;
  progress: number; // 0..1
  message: string;
  engine: MLCEngine | null;
  retry: () => void;
}

export function useModel(): ModelState {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<Omit<ModelState, 'retry'>>({
    status: 'loading',
    progress: 0,
    message: 'Checking your browser for WebGPU…',
    engine: null,
  });

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading', progress: 0, message: 'Checking your browser for WebGPU…', engine: null });
    loadEngine((r) => {
      if (!cancelled) setState((s) => ({ ...s, progress: r.progress, message: r.text }));
    })
      .then((engine) => {
        if (!cancelled) setState({ status: 'ready', progress: 1, message: 'AI salesman is ready', engine });
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : String(err);
          setState({ status: 'error', progress: 0, message: msg, engine: null });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  return { ...state, retry: () => setAttempt((a) => a + 1) };
}
