import { CreateMLCEngine, type InitProgressReport, type MLCEngine } from '@mlc-ai/web-llm';
import type { LlmMessage } from './prompt.service';

/** Llama 3.2 1B Instruct, 4-bit quantized, run in the browser by WebLLM. */
export const MODEL_F16 = 'Llama-3.2-1B-Instruct-q4f16_1-MLC';
export const MODEL_F32 = 'Llama-3.2-1B-Instruct-q4f32_1-MLC';

type GpuNavigator = Navigator & {
  gpu?: { requestAdapter(): Promise<{ features: Set<string> } | null> };
};

/** Returns the model to load, or throws a readable error when WebGPU is unavailable. */
export async function pickModel(): Promise<string> {
  const gpu = (navigator as GpuNavigator).gpu;
  if (!gpu) {
    throw new Error('Your browser does not support WebGPU. Please use a recent Chrome or Edge on a desktop computer.');
  }
  const adapter = await gpu.requestAdapter();
  if (!adapter) {
    throw new Error('No compatible GPU was found. SalesMate needs WebGPU with a working graphics driver.');
  }
  return adapter.features.has('shader-f16') ? MODEL_F16 : MODEL_F32;
}

let enginePromise: Promise<MLCEngine> | null = null;
let progressListener: (report: InitProgressReport) => void = () => undefined;

/** Loads the model once per page; WebLLM caches the weights for later visits. */
export function loadEngine(onProgress: (report: InitProgressReport) => void): Promise<MLCEngine> {
  progressListener = onProgress; // latest caller gets progress (survives React StrictMode remounts)
  if (!enginePromise) {
    enginePromise = pickModel().then((model) =>
      CreateMLCEngine(model, { initProgressCallback: (r) => progressListener(r) }),
    );
    enginePromise.catch(() => {
      enginePromise = null;
    });
  }
  return enginePromise;
}

export async function* streamReply(engine: MLCEngine, messages: LlmMessage[]): AsyncGenerator<string> {
  const chunks = await engine.chat.completions.create({
    messages,
    stream: true,
    temperature: 0,
    max_tokens: 150,
  });
  for await (const chunk of chunks) {
    const delta = chunk.choices[0]?.delta?.content;
    if (delta) yield delta;
  }
}
