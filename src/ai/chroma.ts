export type Model = { version: number; w: number[][]; v: number[] };

export function supportsInference(capabilities: { Worker?: unknown; fetch?: unknown }) {
  return typeof capabilities.Worker === 'function' && typeof capabilities.fetch === 'function';
}

export function checkModel(value: unknown): asserts value is Model {
  const model = value as Partial<Model> | null;
  const weights = (list: unknown, length: number) => Array.isArray(list) && list.length === length && list.every(Number.isFinite);
  if (!model || model.version !== 1 || !Array.isArray(model.w) || model.w.length !== 8 ||
      !model.w.every(row => weights(row, 4)) || !weights(model.v, 9)) throw new Error('The model file is invalid.');
}

export function applyChromaModel(pixels: Uint8ClampedArray, model: Model) {
  const mask = new Uint8ClampedArray(pixels.length / 4);
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i] / 255;
    const g = pixels[i + 1] / 255;
    const b = pixels[i + 2] / 255;
    let logit = model.v[8];
    for (let j = 0; j < 8; j++) {
      const [red, green, blue, bias] = model.w[j];
      logit += model.v[j] * Math.tanh(red * r + green * g + blue * b + bias);
    }
    const foreground = 1 / (1 + Math.exp(logit));
    const confidence = Math.max(0, Math.min(1, (foreground - 0.17) / 0.66));
    mask[i / 4] = confidence * 255;
    pixels[i + 3] *= confidence;
  }
  return mask;
}
