# AAROHAN landing page

Landing page for **AAROHAN** by **MultipliersKraft**: strategy games that let professionals practise leadership, communication, decision making and handling pressure.

## Concept: one night in the grove

The page opens with a story told by scrolling through a living 3D mushroom grove, taken from the Tree of Life game. The visitor is the Elder. Morel, Inkcap, Puffball, Chanterelle and Bracket are the council, each modelled on the real mushroom.

- **Scrolling is the camera.** Twelve scenes run from night, through a storm, up the Heartwood tree and above the clouds to dawn.
- **Two choices change the story.** Trust travels through the roots, changes their colour and how each character stands, and sets the ending. Saying nothing is also an answer. The result can be added to the demo request.
- **The same cast guides the rest of the page:** four worlds that open as you scroll, skill scores drawn as mushrooms on a 0 to 100 scale, and one thread through the learning cycle.
- With reduced motion switched on, scenes change without animation. Without WebGL, a still picture of the grove takes its place and the whole story stays readable.

## Technology Stack & Specifications

| Layer | Technology / Package | Version / Details |
| :--- | :--- | :--- |
| **UI Framework** | React | `^19.0.1` (`react`, `react-dom`) |
| **Language** | TypeScript | `^7.0.2` (`tsc --noEmit` strict typechecking) |
| **Build Tool** | Vite + `@vitejs/plugin-react` | `^8.3.0` (`vite.config.ts` with static asset copy plugin) |
| **Styling** | Tailwind CSS v4 + `@tailwindcss/vite` | `^4.3.3` with custom theme tokens in `src/index.css` |
| **3D** | three.js | `^0.180.0`, loaded separately after the page (`src/story/world.ts`) |
| **Icons** | Lucide React | `^0.546.0` |
| **Typography** | Google Fonts | `Unbounded`, `Onest`, `Baloo 2` (Devanagari) |
| **Runtime / Tooling** | Node.js / `tsx` / `esbuild` | `@types/node ^22.14.0`, `esbuild ^0.28.0` |

## Directory Structure

```text
src/
├── App.tsx              # Section order; holds the visitor's two choices
├── index.css            # Colours, type and component styles
├── data/
│   ├── aarohanData.ts   # Copy, games, benchmarks, FAQs
│   ├── storyData.ts     # The two decisions, their outcomes and trust scores
│   └── images.ts        # Paths to the compressed images
├── story/
│   ├── Story.tsx        # The twelve scenes and their words
│   ├── world.ts         # The grove: camera path, weather, tree, forest, sky
│   └── fungi.ts         # The characters and their materials
└── sections/            # Header, Worlds, Growth, Cycle, Moments, Questions, Booking
```

## Local Development & Build

```bash
# Install dependencies
npm install

# Start local Vite dev server
npx vite --port 5174 --host

# Typecheck & build for production
npm run lint
npm run build
```
