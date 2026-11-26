import { mkdirSync, writeFileSync } from 'node:fs';

let seed = 30519;
const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
const hidden = 8;
const initialWeight = () => random() * 1.2 - 0.6;
const w = Array.from({ length: hidden }, () => Array.from({ length: 4 }, initialWeight));
const v = Array.from({ length: hidden + 1 }, initialWeight);
const sigmoid = x => 1 / (1 + Math.exp(-x));

function example(background) {
  if (background) {
    const g = 0.17 + random() * 0.82;
    return [g * random() * 0.49, g, g * random() * 0.56, 1];
  }
  const rgb = [random(), random(), random()];
  if (rgb[1] > Math.max(rgb[0], rgb[2]) * 1.55) rgb[1] *= 0.57;
  return [...rgb, 1];
}

function forward(input) {
  const activations = w.map(row => Math.tanh(row.reduce((sum, weight, idx) => sum + weight * input[idx], 0)));
  const logit = activations.reduce((sum, value, idx) => sum + value * v[idx], v[hidden]);
  return { activations, prediction: sigmoid(logit) };
}

for (let i = 0; i < 42000; i++) {
  const target = Number(random() < 0.5);
  const input = example(target);
  const { activations, prediction } = forward(input);
  const error = (prediction - target) * 0.075;
  for (let j = 0; j < hidden; j++) {
    const gradient = error * v[j] * (1 - activations[j] ** 2);
    for (let k = 0; k < 4; k++) w[j][k] -= gradient * input[k];
    v[j] -= error * activations[j];
  }
  v[hidden] -= error;
}
mkdirSync('public/models', { recursive: true });
writeFileSync('public/models/chroma-v1.json', JSON.stringify({ version: 1, w, v }));
let correct = 0;
for (let i = 0; i < 2000; i++) {
  const label = i % 2;
  correct += Number(Number(forward(example(label)).prediction >= 0.5) === label);
}
console.log('Chroma neural model trained. Synthetic holdout accuracy: ' + correct + '/2000.');
