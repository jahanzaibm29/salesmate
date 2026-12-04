import { useCallback, useRef, useState } from 'react';
import type { MLCEngine } from '@mlc-ai/web-llm';
import type { BusinessConfig, ChatMessage, Product } from '../types';
import { searchProducts } from '../services/product.service';
import { buildMessages, notFoundReply } from '../services/prompt.service';
import { streamReply } from '../services/ai.service';
import { uid } from '../utils/format';

export function useChat(config: BusinessConfig, products: Product[], engine: MLCEngine | null) {
  const welcome = (): ChatMessage => ({ id: uid(), role: 'assistant', content: config.welcomeMessage });
  const [messages, setMessages] = useState<ChatMessage[]>(() => [welcome()]);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  const send = useCallback(
    async (text: string) => {
      const question = text.trim();
      if (!question || busyRef.current) return;
      busyRef.current = true;
      setBusy(true);

      const history = messages.slice(1); // skip the canned welcome
      const userMsg: ChatMessage = { id: uid(), role: 'user', content: question };
      const replyId = uid();

      // 1. Search the CSV first; the model never answers without this check.
      const result = searchProducts(question, products, config.domainTerms);

      if (result.kind === 'not_found') {
        setMessages((m) => [...m, userMsg, { id: replyId, role: 'assistant', content: notFoundReply(config, result, products) }]);
      } else if (!engine) {
        setMessages((m) => [
          ...m,
          userMsg,
          { id: replyId, role: 'assistant', content: 'The AI model is still loading. Please wait a moment and try again.', error: true },
        ]);
      } else {
        // 2. Ground the model on the verified rows and stream its answer.
        const cards = result.kind === 'match' ? result.products.slice(0, 4) : undefined;
        setMessages((m) => [...m, userMsg, { id: replyId, role: 'assistant', content: '', products: cards }]);
        try {
          for await (const delta of streamReply(engine, buildMessages(config, result, history, question))) {
            setMessages((m) => m.map((msg) => (msg.id === replyId ? { ...msg, content: msg.content + delta } : msg)));
          }
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          setMessages((m) =>
            m.map((x) => (x.id === replyId ? { ...x, content: `Sorry, something went wrong: ${msg}`, error: true } : x)),
          );
        }
      }

      busyRef.current = false;
      setBusy(false);
    },
    [config, engine, messages, products],
  );

  const clear = useCallback(() => {
    engine?.resetChat().catch(() => undefined);
    setMessages([welcome()]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine, config]);

  return { messages, busy, send, clear };
}
