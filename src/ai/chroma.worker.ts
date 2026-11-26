import { applyChromaModel, type Model } from './chroma';

self.onmessage = (event: MessageEvent<{ pixels: ArrayBuffer; model: Model }>) => {
  const pixels = new Uint8ClampedArray(event.data.pixels);
  const start = performance.now();
  const mask = applyChromaModel(pixels, event.data.model);
  self.postMessage({ pixels: pixels.buffer, mask: mask.buffer, ms: performance.now() - start }, { transfer: [pixels.buffer, mask.buffer] });
};
