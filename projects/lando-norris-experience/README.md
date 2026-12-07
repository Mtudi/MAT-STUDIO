# APEX / 04 — Independent Motorsport Experience

An independent motorsport storytelling and creative-engineering study inspired by modern racing culture. This is not an official Lando Norris, McLaren, or Formula 1 product.

## Current phase

**Interactive prototype — build verification pending for this revision; browser QA pending.**

The current branch contains:
- Vite project shell isolated from the repository root.
- Semantic HTML structure and responsive editorial styling.
- GSAP entrance choreography.
- A procedural Three.js helmet-inspired form study (not a real driver's helmet design).
- An interactive circular APEX guide above the 3D object.
- Context-aware English dialogue that changes with the visible page section.
- Optional browser text-to-speech, enabled only after the visitor presses the voice control.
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
- `src/guide-dialogue.js` — contextual dialogue, timed message rotation and optional speech synthesis.
- `src/styles.css` — Precision Motorsport Editorial design system and guide UI.
- `index.html` — semantic document, guide controls and content.

## Guide behavior

- The circular guide displays short messages about APEX / 04 only.
- Dialogue context follows the hero, project and manifesto sections.
- Messages rotate every 11.5 seconds while the page is visible.
- Selecting the voice control enables browser-native speech synthesis; it is off by default because browsers require a user gesture.
- Selecting the dialogue orb advances the message and speaks it when voice is enabled.
- Speech is cancelled when muted or when the document becomes hidden.
- Voice availability and voice quality depend on the visitor's browser and installed system voices. No external voice service or API key is used.

## Art direction

**Precision Motorsport Editorial**

Carbon graphite, warm technical neutrals and a restrained signal-lime accent. Large condensed typography, technical annotations and an original abstract 3D focal object. This direction is distinct from MATUDI Digital Chaos and the Anthony Fu-inspired engineering-library reference.

## Asset and rights policy

- The initial 3D object is generated procedurally in code.
- No driver/team/F1 logos, sponsor marks, official photography, or personal helmet artwork are included.
- Any future external asset must have documented provenance, license and attribution before use.
- The project must remain clearly identified as an independent, unofficial concept.

## Known limitations / not tested

- CI production build for this revision is pending; browser, mobile, accessibility, security, speech compatibility and performance tests are still pending.
- Speech synthesis voices vary by browser, OS and installed language packs; the guide currently speaks English (US).
- Font loading currently uses Google Fonts; a self-hosted/open-license fallback should be evaluated before production.
- The first scene is a geometric study, not a detailed helmet model.
- No Rive integration is included; it remains optional pending a concrete need and current shipping/license review.
- No merge to main or permanent deployment has been made.

## Next engineering steps

1. Run browser smoke tests on desktop and mobile.
2. Inspect dialogue behavior, keyboard controls, voice availability and interruption cases.
3. Inspect reduced-motion, contrast and WebGL fallback behavior.
4. Measure scene frame time, GPU load and asset/bundle sizes on a real mobile device.
5. Refine the 3D form only after the initial baseline is measured.
