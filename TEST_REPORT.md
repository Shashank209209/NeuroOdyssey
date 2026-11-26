# NeuroOdyssey test report

## Run results

Verified on 26 November 2026 on Windows with Node.js 24.14.0, npm 11.9.0, and Microsoft Edge 158.0.4370.33 in Playwright.

| Check | Observed result |
| --- | --- |
| Baseline before changes | Four full persona campaigns passed against the prior local production build. The redesign retains the same core mission, processor, and inference tests. |
| `npm run dev` | Served HTTP 200 on `127.0.0.1:5173`. The redesigned home, character selection, tutorial, keyboard interaction and live item collection were checked in Edge. |
| `npm test` | 18 of 18 tests passed. |
| `npm run build` | TypeScript and Vite succeeded. Output is in `dist/`. The lazy Phaser game bundle exceeded Vite's 500 kB minified warning threshold and was about 356 kB gzip. |
| `npm run preview` | Served the production output on `127.0.0.1:4173` for all Playwright tests. |
| `npm run test:e2e` | 18 of 18 tests passed. Four complete retail campaigns and 14 focused browser checks passed. |

## Assertions exercised

- **Vitest.** Tutorial order and an inactive timer during training, isometric coordinate round-tripping, objective order, inventory and ability prerequisites, scoring and duplicate protection, pause and deadline expiry, retries, assistance, fresh state, NOVA hints, recommendations, collision-safe paths, processor rules, worker capability checks, mask output and document extraction.
- **Full campaigns.** Keyboard movement and interaction in each tutorial, pointer pathfinding and collection, individual workstation tasks, manual erasure and reopening a workstation, slide-title placement, live CPU segmentation and sample cutout, actual drag-and-drop, all four virtual Deadline Crisis routes, Creator PNG export, mission explanations, the personalised report, store demo prompt, budget filtering and clean replay.
- **Browser integration.** Tutorial skip, help, graphics setting, mute, Escape pause, replaying practice in a paused run, expiry and retry, assisted progression, page refresh, navigation away and resume with one canvas, kiosk inactivity, audio decoding and filtering, fictional extraction and sandbox reset.
- **AI resilience.** Loaded real weights, ran the worker, verified representative foreground and background alpha, viewed the generated mask, moved the comparison slider and reran with an offline browser context. Missing weights, missing worker support, stalled requests, and cancellation exercised the labelled fallback or cancellation state.
- **Layout and assets.** Tested 1920 × 1080, 1366 × 768, 1280 × 720 and 390 × 844. A touch-emulated browser completed the interactive tutorial and collected a mission item. Visually inspected the [landing](docs/voxel/landing.png), [character selection](docs/voxel/character-select.png), [tutorial](docs/voxel/tutorial.png) and all four playable voxel rooms.

The redesign checks caught a brief E-key tap getting lost between render frames and a timer edge case during retry under a simulated clock. Keyboard interaction now captures the key press immediately, and timer callbacks verify that they still belong to the current run, stage and attempt.

The model trainer classified 1,960 of 2,000 synthetic RGB holdout examples correctly. SHA-256 of the tested model weights is `514b75ded8e3669109ca4d6ed31b538e78511ab86b4d52c9857bce6973339cd6`. The holdout is evidence about the synthetic training task. Browser inference speed, battery use, GPU and NPU execution, and physical touch performance need separate verification. See [hardware verification](HARDWARE_TESTING.md).
