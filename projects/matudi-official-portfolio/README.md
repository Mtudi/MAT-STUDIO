# MATUDI Official Portfolio

This folder preserves the supplied portfolio baseline and its editable working copy.

- `original/`: baseline snapshot. Do not edit; use it to restore or compare.
- `working/`: active development copy. All upcoming changes belong here.
- The original personal copy and existing player/content are preserved as supplied.

## Files
- `index.html`
- `style.css`
- `script.js`

The working copy currently matches the original baseline. Keep future changes isolated to `working/`.

## Preserved official visual direction

- **Design direction:** Digital Chaos — MATUDI's selected official portfolio direction.
- **Reference source:** [Digital Chaos HTML](../matudi-digital-chaos/index.html)
- **Live profile:** https://matudi-profile-mat-only.vercel.app
- **Editable profile copy:** [working/index.html](./working/index.html)
- **Music:** Assala — غمض عيونك. Preserve the existing MP3 source unless explicitly asked to change it.

## Music full-screen interaction

The `fix/profile-music-fullscreen` branch contains an isolated implementation for the working profile copy:
- Double-tap the sound-wave visualizer to expand the player.
- Uses the Fullscreen API when supported and a CSS viewport fallback when it is not.
- Provides an explicit EXIT FULLSCREEN control and Escape handling.
- Shows a one-time visitor hint and respects reduced-motion preferences.

The exact live HTML snapshot plus the fullscreen patch is preserved at [live/index.html](./live/index.html). The live Vercel project has no confirmed Git repository link, so a push to this repository must not be assumed to deploy it. A direct production deployment was attempted, but Vercel rejected it with its free-team daily deployment quota (HTTP 402); the live website therefore remains unchanged until deployment quota is available.
