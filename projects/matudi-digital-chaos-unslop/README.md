# MATUDI Digital Chaos — Unslop Preview

An isolated refinement preview derived from `projects/matudi-digital-chaos/index.html`.

## Guardrails
- The original project remains unchanged.
- This preview preserves the existing Digital Chaos art direction, page content, career checklist, social destinations, and interaction concepts.
- No deployment, merge, or production promotion is authorized by this change.
- Review the live social/contact destinations and all personal details before publishing.

## Changes in this pass
1. Added a keyboard-visible skip link and a named primary navigation landmark.
2. Made the custom cursor animation event-driven instead of running an endless animation-frame loop.
3. Disabled the custom cursor when reduced motion is requested.
4. Added a fallback that reveals content when `IntersectionObserver` is unavailable.
5. Kept reduced-motion reveal content visible.

## Verification status
- Source transformation checks: performed before commit.
- Browser, mobile, keyboard, screen-reader, and E2E testing: not yet performed.
- Security/privacy and external-link review: pending.
- Production readiness: **not approved**.

## Preview
Open `index.html` directly or use GitHub Pages only after a separate explicit deployment approval.
