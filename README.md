# AAROHAN landing page

Landing page for **AAROHAN** by **MultipliersKraft**: strategy games that let professionals practise leadership, communication, decision making and handling pressure.

## Concept: the ascent of leadership

The landing page introduces all of AAROHAN and gives a taste of each game. Every game then has a page of its own.

| Address | What it is |
| :--- | :--- |
| `/` | The landing page: hero, why gamification, audiences, four guides, one decision from each game, dashboards, skills, how it works, questions, booking |
| `/games/tree-of-life/` | The playable story: twelve scenes told by scrolling through a living 3D mushroom grove |
| `/games/summit-window/`, `/games/aurevia-launch/`, `/games/orbital-horizon/` | A page for each game still in refinement: its guide, the facts and one decision |

- **Every creature is built in code** and shares one look with the grove's mushrooms. There are no model files.
- **Pictures come first.** Each 3D scene starts as a still picture, which stays if WebGL is missing or the visitor prefers less motion.
- **Pages hand over to the booking form through the address**, for example `/?game=summit-window#summit`.

### Two designs to compare

The landing page currently carries two designs of the hero and the "Why gamification?" globes, with a switch at the bottom of the screen. The choice is kept in the address, so links can be shared: `/?design=first` (Design A) and `/?design=worlds` (Design B, the default).

`src/look.ts` holds the switch. It lists the files that belong to each design, so the other one can be removed once the client has chosen. Set `COMPARE` to `false` to hide the switch.

### Common changes

- **Add the trailer:** set `TRAILER` in `src/data/ascentData.ts`. The video and its hero button then appear.
- **Launch a game:** set its `status` to `Live Pilot Ready` in `src/data/aarohanData.ts`. Its button becomes "Play".
- **Redo the still pictures** after changing a creature or scene: see `tools/render-stills.mjs`.

## Technology Stack & Specifications

| Layer | Technology / Package | Version / Details |
| :--- | :--- | :--- |
| **UI Framework** | React | `^19.0.1` (`react`, `react-dom`) |
| **Language** | TypeScript | `^7.0.2` (`tsc --noEmit` strict typechecking) |
| **Build Tool** | Vite + `@vitejs/plugin-react` | `^8.3.0` (`vite.config.ts` with static asset copy plugin) |
| **Styling** | Tailwind CSS v4 + `@tailwindcss/vite` | `^4.3.3` with custom theme tokens in `src/index.css` |
| **3D** | three.js | `^0.180.0`, loaded separately after the page |
| **Icons** | Lucide React | `^0.546.0` |
| **Typography** | Google Fonts | `Unbounded`, `Onest`, `Baloo 2` (Devanagari) |
| **Runtime / Tooling** | Node.js / `tsx` / `esbuild` | `@types/node ^22.14.0`, `esbuild ^0.28.0` |

## Directory Structure

```text
games/<id>/index.html    # One small HTML file per game page
tools/                   # Makes the still pictures of the 3D scenes
src/
├── App.tsx              # The landing page: section order and booking hand-over
├── main.tsx, game.tsx, tree-of-life.tsx   # Entry points
├── index.css            # Shared base and the grove story
├── ascent.css           # The landing page and game pages
├── data/
│   ├── ascentData.ts    # Landing copy, games, tastes, audiences, skills, example dashboard
│   ├── aarohanData.ts   # Game facts, benchmarks, FAQs
│   ├── storyData.ts     # The grove's two decisions, their outcomes and trust scores
│   ├── links.ts         # Links that carry a message to the booking form
│   └── images.ts        # Paths to the compressed images
├── cosmos/
│   ├── creatures.ts     # The mascots and the supporting cast
│   ├── parts.ts         # Limbs, blades, faces, steam and glass
│   ├── globes.ts        # The four game worlds in glass globes
│   ├── scenery.ts       # Planet, mountain, rocket and tree
│   ├── worlds.ts        # Design B's hero: all four games in one scene
│   ├── stage.ts         # One renderer that draws every creature on the page
│   ├── Actor.tsx        # Puts a creature on the page
│   └── island.ts        # Design A's hero
├── story/               # The grove: page, scenes, 3D world and mushrooms
└── sections/            # One file per section, plus GamePage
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
