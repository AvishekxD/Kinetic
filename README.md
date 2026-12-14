# Kinetic UI Archive

An experimental UI archive exploring expressive interfaces, motion, color, and sound. It currently includes a cinematic video-making studio and an interactive color-systems showcase.

## Experiments

- **Match Cut Studio** — Create short narrative videos with animated typography, randomized custom photos, print-inspired effects, music, and foley. Export videos as MP4 at 1080p or 1440p.
- **Light Systems** — Explore interactive color systems, contrast, and liquid-glass-inspired interface treatments.
- **Under-construction landing page** — The home page is temporarily a maintenance screen while the archive is being developed.

## Getting started

### Requirements

- Node.js 20.9 or later
- npm

### Run locally

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and visit an experiment:

- [Match Cut Studio](http://localhost:3000/experiments/match-cut)
- [Light Systems](http://localhost:3000/experiments/light-systems)

## Project commands

```bash
npm run dev              # Start the development server
npm run build            # Create a production build
npm start                # Serve the production build
npm run test:light-systems
npx tsc --noEmit         # Check TypeScript types
```

## Built with

- Next.js 16 and React 19
- TypeScript
- Tailwind CSS 4
- Framer Motion

## Project structure

```text
src/
  app/                    # App Router pages and global styles
  components/             # Experiment interfaces and shared UI
  config/                 # Experiment metadata
public/                   # Static images and assets
scripts/                  # Project-specific checks
```

Made by [@Avishekk_](https://x.com/Avishekk_).
