<<<<<<< HEAD
# NeuroOdyssey — Life Beyond Limits

**Four Worlds. One Journey. Limitless Possibilities.**

NeuroOdyssey is a playable browser adventure built for the CMRIT × Intel 1 Million Minds student competition. A short retail session helps shoppers connect the AI they already use with practical questions about compatible applications, privacy and how local workloads run on a laptop.

## Run locally

Use Node.js 22.12+ or Node.js 24 and npm. The commands were verified with Node.js 24.14.0 and npm 11.9.0.

```sh
npm install
npm run dev
```

Open [the local development server](http://127.0.0.1:5173/). Choose **Play Now** and select a persona. Learn movement, navigation, interaction and NeuroBoost in a short hands-on tutorial. Select **Start Mission** to begin the run, or **Skip tutorial** if you know the controls. **Retail run** gives you 30 seconds per mission. **Free play** is untimed. Move with WASD, arrows, the on-screen directional buttons or by tapping a destination. Follow the gold marker and enter the highlighted object’s range. Open the workstation with E, **Interact**, or by tapping it. Drag items into panels, or select an item and then select its destination.

```sh
npm test
npm run build
npm run preview
```

The production build is written to `dist/`. Open [the local production preview](http://127.0.0.1:4173/). The artifact uses relative assets and hash-based routes so page refreshes and directory-based static serving work with the same files.

For browser tests, first build the production output. Then run:

```sh
npx playwright install chromium
npm run test:e2e
```

If Microsoft Edge is already installed, set `NEURO_BROWSER=msedge` in your test process environment to use that channel. Set `NEURO_DEV_SERVER=1` to point Playwright at the development server.

## Campaigns

| World | Missions | Deadline Crisis |
| --- | --- | --- |
| Lumen Campus · Student | Recover study notes, organise an assignment, then cut out an image and build a slide | Compile and render the submission, extract notes and package the slides |
| Volt Arena · Gamer | Navigate an obstacle course, recover power-ups and restore a stream with an overlay and background effect | Route game rendering, stream maintenance, microphone effects and highlight encoding |
| Prism Studio · Content Creator | Gather campaign assets, choose a canvas, refine a mask and assemble a poster | Process creative workloads and export the player's poster as an 800 × 1000 PNG |
| Meridian Central · Professional | Confirm a fictional client code with audio or captions, then extract and place a fictional business figure | Process the report, presentation, meeting effects and departure brief |

- **NeuroVerse** has four original 2.5D isometric voxel maps. Collision-aware movement, objective markers, collectible props, inventory, workstations, and an untimed tutorial guide each character. Run mode controls the countdown. Players can pause, retry and use assisted progression.
- **NeuroBoost** unlocks mission tools and lights the workstation. The tutorial practice switch is separate from mission XP and real tool unlocks. The finale enables a simulated NPU for compatible jobs.
- **NOVA** appears as an animated voxel companion with short contextual instructions, re-openable controls, an inactivity hint and optional browser voice. Game ambience and effects have a separate mute control.
- **Deadline Crisis** models processor compatibility, timed arrivals, queue capacity, reallocation and fictional energy. The CPU can also run the applicable inference workload.
- **NeuroLab** provides actual in-tab image inference, an adjustable before-and-after view, a generated mask, an offline rerun, audio filtering, rule-based document extraction and a processor sandbox.
- **Compare PCs** explains common hardware and application considerations. Its verified measurements tab is driven by a benchmark data file.
- **Your NeuroDNA** is a field journal with actual mission outcomes, unlocked abilities, a manual-versus-assisted editing record when applicable, and the creator’s finished poster. Persona-specific buying reasoning and an in-store demo prompt complement the budget-aware profiles in **Explore AI PCs**.
- **Kiosk mode** returns an inactive visitor to a clean home after 90 seconds. It preserves active play. Fullscreen support follows the browser's API. Sessions live in memory and reset on a full refresh.

## Architecture

| Directory | Responsibility |
| --- | --- |
| `src/app/` | Hash routing, shared navigation, page metadata, kiosk lifecycle and error boundary |
| `src/pages/` | Landing, persona setup, arena, NeuroLab, comparison, report and laptop discovery |
| `src/components/` | Arena bridge, mission editors, drag-and-drop, audio and image tools, and processor controls |
| `src/game/` | Phaser renderer, collision and routing, Zustand session, queue simulation, sound and PNG export |
| `src/ai/` | Image inference, model checking, worker lifecycle and fictional document extraction |
| `src/data/` | World and mission metadata, recommendation logic, specification catalogue and benchmark data |
| `src/styles/` | Responsive design tokens, layouts, controls and reduced-motion rules |
| `public/` | Brand mark, local art, labelled media and trained chroma model |
| `scripts/` | Deterministic model training |
| `tests/`, `e2e/` | Vitest mechanics and Playwright integration and full browser journeys |

React, TypeScript and Vite provide the application layer. Phaser Canvas projects a shared ground plane into an isometric view. Original voxel geometry draws depth-ordered furniture and characters above a cached procedural floor. The scene converts pointer input back to ground coordinates and dispatches real movement, collection and interaction events into the typed Zustand session. Low, medium and high detail settings change the scene without changing collisions, timing or mission rules. React observes that state for mission UI and timer updates. NeuroLab, reporting, hardware pages and the arena load on demand. Web Audio provides signal filtering and original game effects.

## Local AI and simulation

**Live inference.** An eight-hidden-unit neural network classifies pixel colours using locally trained weights. The browser loads the small weights file on demand and evaluates it on the CPU in a worker. The default input is an original robot illustration. You can use a local PNG, JPEG or WebP with an even green backdrop. The model is designed for chroma segmentation and can remove green parts of a subject or leave mixed edge pixels. The deterministic training script, `npm run train:model`, uses synthetic colour examples and scores a separate synthetic holdout. This score describes that dataset only.

The tool has model loading progress, cancellation, a 10-second timeout and a labelled authored fallback for the bundled sample. After one successful sample run, the current tab can rerun inference from memory with networking disabled. A full offline launch or reload requires serving the static files locally or having the needed assets available.

**Audio and documents.** A browser notch filter removes a known synthetic tone from fictional recorded speech. The fiction document demo extracts a value with a transparent text rule. NOVA uses contextual game-state rules and optional platform speech synthesis.

**Processor simulation.** Queue speed, capacity, energy and stream quality are fictional. Dedicated acceleration and measured performance depend on the actual device and application. The application's cutout executes on the CPU. See [Intel's system configuration guidance](https://www.intel.com/content/www/us/en/developer/articles/system-requirements/system-configuration-recommendations-for-ai-pcs.html).

## Evidence, attribution and limitations

The catalogue uses specification profiles while model-specific prices, SKU details and app support remain unverified. See [hardware verification](HARDWARE_TESTING.md), [test results](TEST_REPORT.md) and [implementation status](DEVELOPMENT_STATUS.md). Cross-device performance, physical touch and runtime-specific accelerator verification remain open.

### Redesigned local screens

- [Voxel landing page](docs/voxel/landing.png)
- [Character selection](docs/voxel/character-select.png)
- [Interactive tutorial](docs/voxel/tutorial.png)
- [Student arena after collecting a document](docs/voxel/student-arena.png)
- [Gamer arena](docs/voxel/gamer-arena.png)
- [Creator arena](docs/voxel/creator-arena.png)
- [Professional arena](docs/voxel/professional-arena.png)
- [Deadline Crisis with an active CPU workload](docs/voxel/processor-workstation.png)

The GIFs in [docs/gameplay](docs/gameplay) depict the earlier top-down build.

- The built-in image generation tool made the [voxel landing art](public/assets/voxel-hero.webp) and portraits for [Student](public/assets/voxel-student.webp), [Gamer](public/assets/voxel-gamer.webp), [Creator](public/assets/voxel-creator.webp) and [Professional](public/assets/voxel-professional.webp). See the [generation prompts](docs/voxel/ART_DIRECTION.md).
- Phaser graphics, the favicon, the robot fixture and the fallback cutout are original application assets. The speech sample was synthesised from fictional dialogue using the local Microsoft Zira voice. Game effects are procedural. Interface icons are from [Lucide](https://lucide.dev/).
- Team contribution names were not supplied.
=======
# NeuroOdyssey
>>>>>>> efdabd872959f7b34bf125fdac3060144d11c41b
