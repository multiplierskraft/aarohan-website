# AAROHAN — V1 Arcade Edition (`AAROHAN-Arcade-V1`)

An isolated **V1 Arcade Edition** landing page for **AAROHAN** by **MultipliersKraft**, framing AAROHAN as an experiential talent simulation gaming suite and storefront rather than a single game.

## Core Positioning & Storefront Structure

- **Category A · Guided Interactive Simulated Game:** *The Tree of Life* (facilitator-led briefing, live hints, and structured debriefing, validated with 2,500+ professionals).
- **Category B · Self-Paced Simulated Games (3 Choices):** *The Aurevia Launch*, *The Summit Window*, and *Orbital Horizon*.
- **Arcade USPs:** Leaderboard, Smart Hints, Guided Interactions by a Professional, Individual Reports, Structured Briefing, Guided Debriefing, and Reflective Journaling.
- **Responsive Design:** Built mobile-first with Tailwind CSS v4 breakpoints (`sm`, `md`, `lg`, `xl`), collapsible mobile navigation drawer, and adaptive grid layouts.

## Technology Stack & Specifications

| Layer | Technology / Package | Version / Details |
| :--- | :--- | :--- |
| **UI Framework** | React | `^19.0.1` (`react`, `react-dom`) |
| **Language** | TypeScript | `^7.0.2` (`tsc --noEmit` strict typechecking) |
| **Build Tool** | Vite + `@vitejs/plugin-react` | `^8.3.0` (`vite.config.ts` with static asset copy plugin) |
| **Styling** | Tailwind CSS v4 + `@tailwindcss/vite` | `^4.3.3` with custom theme tokens in `src/index.css` |
| **Icons** | Lucide React | `^0.546.0` |
| **Typography** | Google Fonts | `Playfair Display`, `Plus Jakarta Sans`, `Noto Serif Devanagari` |
| **Runtime / Tooling** | Node.js / `tsx` / `esbuild` | `@types/node ^22.14.0`, `esbuild ^0.28.0` |

## Directory Structure

```text
AAROHAN-Arcade-V1/
├── index.html                  # Document head, SEO/OG tags, and font imports
├── package.json                # Scripts (dev, build, preview, lint) & dependencies
├── tsconfig.json               # TypeScript configuration (ES2022, react-jsx)
├── vite.config.ts              # Vite + Tailwind v4 + unbundled asset copy plugin
└── src/
    ├── App.tsx                 # Streamlined V1 Arcade Edition section flow
    ├── index.css               # Tailwind v4 theme variables & animations
    ├── main.tsx                # React 19 root mount
    ├── data/
    │   └── aarohanData.ts      # Structured copy, world catalog, simulator choices, FAQs
    ├── assets/images/          # World previews & comparison photography
    └── components/
        ├── Navbar.tsx          # Sticky header + mobile drawer + chapter rail
        ├── HeroSection.tsx     # Preloader, animated AAROHAN masthead, & CTAs
        ├── KnowingDoingGap.tsx # Scroll-linked Knowing vs. Doing bridge
        ├── EnterpriseOutcomes.tsx # Quantified impact & cohort benchmark radar
        ├── ManifestoSection.tsx   # Token-by-token scroll-lit talent manifesto
        ├── TrustSimulator.tsx  # Interactive 3D Canvas Trust Grove simulator + CTAs
        ├── DebriefFlow.tsx     # 4-step debrief loop + 7-feature Arcade USP toolkit
        ├── LeadersMirror.tsx   # Self-assessment mirror & illustrative Run Report
        ├── WorldsShowcase.tsx  # Bifurcated Storefront (Category A Guided / Category B Self-Paced)
        ├── ExecutiveImpact.tsx # 4-card CXO value breakdown (01–04)
        ├── CompareSlider.tsx   # Interactive workshop vs. AAROHAN comparison slider
        ├── UseCasesAccordion.tsx # Talent pipeline fit accordion
        ├── FaqSection.tsx      # B2B buyer FAQ accordion
        └── SummitBooking.tsx   # Demo & pilot request form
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
