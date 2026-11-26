import { checkModel, supportsInference, type Model } from './chroma';
import ChromaWorker from './chroma.worker?worker&inline';
import sampleImage from './assets/chroma-sample.svg?raw';
import fallbackImage from './assets/chroma-cutout.svg?raw';

export const sample = 'data:image/svg+xml,' + encodeURIComponent(sampleImage);
export const sampleCutout = 'data:image/svg+xml,' + encodeURIComponent(fallbackImage);
export type Inference = { cutout: string; mask: string; ms: number; loadMs: number; cached: boolean };
export type Progress = (label: string) => void;
let storedModel: Model | undefined;
let storedSample: HTMLImageElement | undefined;

export function canRunCachedSample() { return Boolean(storedModel && storedSample); }

export async function loadModel(signal: AbortSignal, progress: Progress) {
  signal.throwIfAborted();
  if (storedModel) return storedModel;
  const response = await fetch(import.meta.env.BASE_URL + 'models/chroma-v1.json', { signal });
  if (!response.ok) throw new Error('Could not load the local model.');
  const total = Number(response.headers.get('Content-Length'));
  const reader = response.body?.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let raw = '';
  if (reader) {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      raw += decoder.decode(value, { stream: true });
      progress(total ? 'Loading model · ' + Math.min(100, Math.round(size / total * 100)) + '%' : 'Loading model · ' + size + ' bytes');
    }
    raw += decoder.decode();
  } else raw = await response.text();
  const model: unknown = JSON.parse(raw);
  checkModel(model);
  signal.throwIfAborted();
  storedModel = model;
  return model;
}

function imageFrom(source: string, signal: AbortSignal) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    if (signal.aborted) { reject(signal.reason); return; }
    const image = new Image();
    const cancel = () => { image.src = ''; end(() => reject(signal.reason)); };
    function end(done: () => void) {
      signal.removeEventListener('abort', cancel);
      image.onload = image.onerror = null;
      done();
    }
    signal.addEventListener('abort', cancel, { once: true });
    image.onload = () => end(() => resolve(image));
    image.onerror = () => end(() => reject(new Error('Unable to open the image.')));
    image.src = source;
  });
}

function workerInference(pixels: ImageData, model: Model, signal: AbortSignal) {
  return new Promise<{ pixels: ArrayBuffer; mask: ArrayBuffer; ms: number }>((resolve, reject) => {
    if (signal.aborted) { reject(signal.reason); return; }
    const worker = new ChromaWorker();
    const cancel = () => finish(() => reject(signal.reason));
    function finish(done: () => void) {
      signal.removeEventListener('abort', cancel);
      worker.terminate();
      done();
    }
    signal.addEventListener('abort', cancel, { once: true });
    worker.onmessage = event => finish(() => resolve(event.data));
    worker.onerror = () => finish(() => reject(new Error('The local inference worker could not run.')));
    try { worker.postMessage({ pixels: pixels.data.buffer, model }, [pixels.data.buffer]); }
    catch (error) { finish(() => reject(error)); }
  });
}

export async function segment(source: string, progress: Progress, signal: AbortSignal, cacheOnly = false): Promise<Inference> {
  if (!supportsInference(globalThis)) throw new Error('This browser does not support the local inference worker.');
  const operation = AbortSignal.any([signal, AbortSignal.timeout(10000)]);
  const cached = Boolean(storedModel);
  const loadStart = performance.now();
  progress(cached ? 'Using cached model' : 'Loading local neural model…');
  if (cacheOnly && (source !== sample || !canRunCachedSample())) throw new Error('Run the bundled sample once to prepare the offline demo.');
  const [model, image] = await Promise.all([
    cacheOnly ? storedModel! : loadModel(operation, progress),
    source === sample && storedSample ? storedSample : imageFrom(source, operation),
  ]);
  if (source === sample) storedSample = image;
  const loadMs = performance.now() - loadStart;
  const scale = Math.min(1, 560 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('This browser does not provide a Canvas 2D context.');
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  progress('Running local CPU inference…');
  const result = await workerInference(ctx.getImageData(0, 0, canvas.width, canvas.height), model, operation);
  operation.throwIfAborted();
  ctx.putImageData(new ImageData(new Uint8ClampedArray(result.pixels), canvas.width, canvas.height), 0, 0);
  const cutout = canvas.toDataURL();
  const mask = ctx.createImageData(canvas.width, canvas.height);
  new Uint8ClampedArray(result.mask).forEach((value, index) => {
    const i = index * 4;
    mask.data.set([value, value, value, 255], i);
  });
  ctx.putImageData(mask, 0, 0);
  return { cutout, mask: canvas.toDataURL(), ms: result.ms, loadMs, cached };
}
