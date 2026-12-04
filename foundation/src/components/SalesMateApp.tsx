import { useMemo, useState, type CSSProperties } from 'react';
import type { AppConfig, BusinessConfig, Product } from '../types';
import { useCatalog } from '../hooks/useCatalog';
import { useModel } from '../hooks/useModel';
import { useProfile } from '../hooks/useProfile';
import { isInStock } from '../utils/format';
import { ModelStatusBar } from './ModelStatusBar';
import { SetupScreen } from './SetupScreen';
import { ChatScreen } from './ChatScreen';

function sampleQuestions(products: Product[]): string[] {
  const first = products.find((p) => isInStock(p.availability) !== false) ?? products[0];
  return [
    'What do you sell?',
    ...(first ? [`How much is the ${first.item_name}?`] : []),
    'What is available right now?',
    'What is your cheapest item?',
  ];
}

/** The whole SalesMate product. An app only passes its static AppConfig. */
export function SalesMateApp({ app }: { app: AppConfig }) {
  const [screen, setScreen] = useState<'setup' | 'chat'>('setup');
  const [session, setSession] = useState(0); // bumping it drops the chat memory
  const profile = useProfile(app.id);
  const catalog = useCatalog(app.id);
  const model = useModel(); // starts downloading immediately, in the background

  const name = profile.name.trim();
  const ready = Boolean(name && catalog.products.length);

  const config = useMemo<BusinessConfig>(
    () => ({
      ...app,
      name: name || 'Your business',
      description: profile.description.trim(),
      welcomeMessage: `Welcome to ${name || 'our shop'}! ${app.logo} I'm your SalesMate. Ask me about our products, prices or availability.`,
      domainTerms: `${name} ${profile.description}`.split(/\s+/).filter(Boolean),
      sampleQuestions: sampleQuestions(catalog.products),
    }),
    [app, name, profile.description, catalog.products],
  );

  const resetBusiness = async () => {
    profile.clear();
    await catalog.clear();
    await model.engine?.resetChat().catch(() => undefined);
    setSession((s) => s + 1);
    setScreen('setup');
  };

  return (
    <div className="flex h-screen flex-col bg-slate-100" style={{ '--accent': app.accentColor } as CSSProperties}>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] text-xl shadow">{app.logo}</div>
            <div>
              <p className="text-lg font-bold leading-tight text-slate-900">
                SalesMate <span className="font-normal text-slate-400">·</span>{' '}
                <span className="text-[var(--accent)]">{name || app.edition}</span>
              </p>
              <p className="text-xs text-slate-500">
                Your Business. Your AI Salesman. <span className="text-slate-400">· {app.edition}</span>
              </p>
            </div>
          </div>
          <nav className="flex rounded-lg bg-slate-100 p-1 text-sm">
            {(['setup', 'chat'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setScreen(s)}
                disabled={s === 'chat' && !ready}
                className={`rounded-md px-3 py-1.5 disabled:opacity-40 ${screen === s ? 'bg-white font-medium shadow-sm' : 'text-slate-500'}`}
              >
                {s === 'setup' ? 'Shopkeeper' : 'Customer chat'}
              </button>
            ))}
          </nav>
        </div>
        <div className="mx-auto max-w-5xl px-6 pb-3">
          <ModelStatusBar model={model} />
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto">
        {screen === 'setup' ? (
          <SetupScreen
            config={config}
            catalog={catalog}
            profile={profile}
            canChat={ready}
            onOpenChat={() => setScreen('chat')}
            onReset={resetBusiness}
          />
        ) : (
          <ChatScreen key={`${session}:${name}`} config={config} products={catalog.products} model={model} />
        )}
      </main>
    </div>
  );
}
