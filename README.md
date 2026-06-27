# Safal S. Bhalerao — Immersive CV

A cinematic, WebGL-driven portfolio / CV for **Safal S. Bhalerao** — AI / LLM
Analyst, Multimodal Evaluation & Data Quality Specialist.

Built as a "visual experience" rather than a traditional resume page: a living
plasma core, an abstract human silhouette of light, ambient cosmic particles,
and scroll-synced storytelling.

## Tech / setup

| Concern | Library |
| --- | --- |
| Interactive plasma sphere | **Three.js** |
| Realtime WebGL rendering | **@react-three/fiber** (React Three Fiber) |
| Procedural electric energy | **GLSL shaders** (custom vertex/fragment) |
| Scroll-synced animation | **GSAP + ScrollTrigger** |
| Butter-smooth scrolling | **Lenis** |
| Cinematic glow (no video assets) | **Bloom** via `@react-three/postprocessing` |

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173  (set VITE_BASE=/ for root paths)
```

## Build

```bash
npm run build    # outputs to dist/
npm run preview  # preview the production build
```

## Deploy to GitHub Pages

The Vite `base` is preset to `/safal-portfolio/` to match
`safalb1.github.io/safal-portfolio`. Push to a `safal-portfolio` repo and enable
Pages (GitHub Actions). The included workflow builds and deploys on every push
to `main`.

If you deploy under a different path, set `VITE_BASE` accordingly, e.g.:

```bash
VITE_BASE=/ npm run build         # user/root site (safalb1.github.io)
VITE_BASE=/my-repo/ npm run build # different repo name
```

## Accessibility & performance

- Respects `prefers-reduced-motion` (disables smooth scroll, reveals, pulses).
- WebGL scene is lazy-loaded so first paint stays fast.
- Capped device-pixel-ratio and multisampling for smooth rendering on laptops.
