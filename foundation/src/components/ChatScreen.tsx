import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { BusinessConfig, ChatMessage, Product } from '../types';
import type { ModelState } from '../hooks/useModel';
import { useChat } from '../hooks/useChat';
import { AvailabilityBadge } from './ProductTable';
import { formatPrice } from '../utils/format';

interface Props {
  config: BusinessConfig;
  products: Product[];
  model: ModelState;
}

function ProductCards({ products, currency }: { products: Product[]; currency: string }) {
  return (
    <div className="mt-2 grid gap-2 sm:grid-cols-2">
      {products.map((p) => (
        <div key={p.item_name} className="rounded-xl border border-slate-200 bg-white p-3 text-left shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-semibold text-slate-800">{p.item_name}</p>
            <p className="whitespace-nowrap text-sm font-semibold text-[var(--accent)]">{formatPrice(p.price, currency)}</p>
          </div>
          {p.description && <p className="mt-0.5 text-xs text-slate-500">{p.description}</p>}
          <div className="mt-1.5 flex items-center justify-between">
            <AvailabilityBadge value={p.availability} />
            <span className="text-[10px] text-slate-400">✓ from catalog</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function Bubble({ msg, config, logo }: { msg: ChatMessage; config: BusinessConfig; logo: string }) {
  const mine = msg.role === 'user';
  return (
    <div className={`flex gap-3 ${mine ? 'flex-row-reverse' : ''}`}>
      {!mine && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/10 text-lg">{logo}</div>
      )}
      <div className={`max-w-[80%] ${mine ? 'text-right' : ''}`}>
        <div
          className={`inline-block whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-left text-sm leading-relaxed ${
            mine
              ? 'rounded-br-sm bg-[var(--accent)] text-white'
              : msg.error
                ? 'rounded-bl-sm border border-red-200 bg-red-50 text-red-700'
                : 'rounded-bl-sm bg-white text-slate-800 shadow-sm'
          }`}
        >
          {msg.content || <TypingDots />}
        </div>
        {msg.products && msg.products.length > 0 && msg.content && (
          <ProductCards products={msg.products} currency={config.currency} />
        )}
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <span className="inline-flex gap-1 py-1" aria-label="Thinking">
      {[0, 150, 300].map((d) => (
        <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: `${d}ms` }} />
      ))}
    </span>
  );
}

export function ChatScreen({ config, products, model }: Props) {
  const { messages, busy, send, clear } = useChat(config, products, model.engine);
  const [text, setText] = useState('');
  const bottom = useRef<HTMLDivElement>(null);
  const ready = model.status === 'ready';

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!text.trim() || busy || !ready) return;
    void send(text);
    setText('');
  };

  return (
    <div className="mx-auto flex h-full w-full max-w-3xl flex-col">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <div>
          <p className="font-semibold text-slate-800">{config.name}</p>
          <p className="text-xs text-slate-500">{config.description}</p>
        </div>
        <button onClick={clear} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50">
          Clear conversation
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50 px-4 py-6">
        {messages.map((m) => (
          <Bubble key={m.id} msg={m} config={config} logo={config.logo} />
        ))}
        {messages.length === 1 && (
          <div className="flex flex-wrap gap-2 pl-11">
            {config.sampleQuestions.map((q) => (
              <button
                key={q}
                disabled={!ready || busy}
                onClick={() => void send(q)}
                className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-600 hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        )}
        <div ref={bottom} />
      </div>

      <form onSubmit={submit} className="flex gap-2 border-t border-slate-200 bg-white p-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={ready ? 'Ask about our products, prices or availability…' : 'Waiting for the AI to load…'}
          disabled={!ready}
          className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)] disabled:bg-slate-100"
        />
        <button
          type="submit"
          disabled={!ready || busy || !text.trim()}
          className="rounded-xl bg-[var(--accent)] px-5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-40"
        >
          {busy ? '…' : 'Send'}
        </button>
      </form>
    </div>
  );
}
