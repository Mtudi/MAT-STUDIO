# APEX / 04 — Independent Motorsport Experience

An independent motorsport storytelling and creative-engineering study inspired by modern racing culture. This is not an official Lando Norris, McLaren, or Formula 1 product.

## Current phase

**Interactive prototype — text-only guide integrated; latest production build verification pending.**

The current branch contains:
- Vite project shell isolated from the repository root.
- Semantic HTML structure and responsive editorial styling.
- GSAP entrance choreography.
- A procedural Three.js helmet-inspired form study (not a real driver's helmet design).
- A circular APEX guide dynamically anchored above the 3D object.
- Context-aware English dialogue about APEX / 04, selected by the visible page section.
- Optional browser-native speech synthesis, enabled only after the visitor activates the voice control.
- A message advances automatically every 11.5 seconds; clicking the circle advances it and speaks it when voice is enabled.
- Automatic rotation pauses while the visitor hovers or focuses the guide, and while the document is hidden; speech is cancelled when muted or the page is hidden.
- Subtle pointer-responsive 3D motion, reduced-motion support, visibility pausing, resize handling, WebGL fallback and explicit GPU resource disposal.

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

- `src/main.js` — page orchestration, guide anchoring, entrance motion and lifecycle.
- `src/scene/helmet-scene.js` — isolated Three.js scene, pointer response and resource lifecycle.
- `src/guide-dialogue.js` — section-aware dialogue, timed rotation, optional speech synthesis and interaction lifecycle.
- `src/styles.css` — Precision Motorsport Editorial design system and circular guide UI.
- `index.html` — semantic document, guide control and page content.

## Guide behavior

- The circular guide is anchored above the 3D helmet using its projected position, so it follows the character's subtle movement.
- Dialogue is limited to APEX / 04 and changes across the hero, project, manifesto and closing sections.
- Messages rotate every 10.5 seconds while the page is visible.
- Clicking the circle advances the message; hover and keyboard focus pause automatic rotation.
- Voice is optional and uses the browser's built-in SpeechSynthesis API; no external voice service or API key is used.
- The guide only speaks about APEX / 04. Voice quality and available voices depend on the browser, operating system and installed English voices.

## Art direction

**Precision Motorsport Editorial**

Carbon graphite, warm technical neutrals and a restrained signal-lime accent. Large condensed typography, technical annotations and an original abstract 3D focal object. This direction is distinct from MATUDI Digital Chaos and the Anthony Fu-inspired engineering-library reference.

## Asset and rights policy

- The initial 3D object is generated procedurally in code.
- No driver/team/F1 logos, sponsor marks, official photography, or personal helmet artwork are included.
- Any future external asset must have documented provenance, license and attribution before use.
- The project must remain clearly identified as an independent, unofficial concept.

## Known limitations / not tested

- CI production build for the voice-enabled revision is pending; browser, mobile, accessibility, security, speech-compatibility and performance tests are still pending.
- The 3D object remains a geometric study, not a detailed helmet model.
- Font loading currently uses Google Fonts; a self-hosted/open-license fallback should be evaluated before production.
- No Rive integration is included; it remains optional pending a concrete need and current shipping/license review.
- No merge to main or permanent deployment has been made.

## Next engineering steps

1. Run browser smoke tests on desktop and mobile.
2. Inspect guide placement and dialogue behavior at different viewport sizes.
3. Inspect reduced-motion, keyboard, contrast and WebGL fallback behavior.
4. Measure scene frame time, GPU load and asset/bundle sizes on a real mobile device.
5. Refine the 3D form only after the initial baseline is measured.
