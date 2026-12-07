# APEX / 04 — Independent Motorsport Experience

An independent motorsport storytelling and creative-engineering study inspired by modern racing culture. This is not an official Lando Norris, McLaren, or Formula 1 product.

## Current phase

**Scaffold / early prototype — not production-ready.**

The current branch contains:
- Vite project shell isolated from the repository root.
- Semantic HTML structure and responsive editorial styling.
- GSAP entrance choreography.
- A procedural Three.js helmet-inspired form study (not a real driver's helmet design).
- Reduced-motion handling, visibility pausing, resize handling, WebGL fallback, and explicit GPU resource disposal.

## Local development

From this directory:

```bash
npm install
npm run dev
```

Build and preview:

```bash
npm run build
npm run preview
```

## Architecture

- `src/main.js` — page orchestration, entrance motion and lifecycle.
- `src/scene/helmet-scene.js` — isolated Three.js scene and resource lifecycle.
- `src/styles.css` — Precision Motorsport Editorial design system.
- `index.html` — semantic document and content.

## Art direction

**Precision Motorsport Editorial**

Carbon graphite, warm technical neutrals and a restrained signal-lime accent. Large condensed typography, technical annotations and an original abstract 3D focal object. This direction is distinct from MATUDI Digital Chaos and the Anthony Fu-inspired engineering-library reference.

## Asset and rights policy

- The initial 3D object is generated procedurally in code.
- No driver/team/F1 logos, sponsor marks, official photography, or personal helmet artwork are included.
- Any future external asset must have documented provenance, license and attribution before use.
- The project must remain clearly identified as an independent, unofficial concept.

## Known limitations / not tested

- No install, Vite build, browser, mobile, accessibility, security, or performance test has been run yet.
- Font loading currently uses Google Fonts; a self-hosted/open-license fallback should be evaluated before a production release.
- The first scene is a geometric study, not a detailed helmet model.
- No Rive integration is included; it remains optional pending a concrete need and current shipping/license review.
- No deployment or live-site change has been made.

## Next engineering steps

1. Install dependencies and produce the first build.
2. Run browser smoke tests on desktop and mobile.
3. Inspect reduced-motion, keyboard, contrast and WebGL fallback behavior.
4. Measure scene frame time, GPU load and asset/bundle sizes on a real mobile device.
5. Refine the 3D form only after the initial baseline is measured.
