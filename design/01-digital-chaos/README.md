# Design 01 — Digital Chaos

<small>MATUDI Design System · Official / Active · Version 1.0</small>

## 1. Identity

**Digital Chaos** is the first official visual design direction for MATUDI projects. It combines editorial brutalism, oversized typography, asymmetric composition, vivid color blocking, restrained technical labels, and playful motion.

**Core character:** expressive, experimental, direct, energetic, independent.

**Reference implementation:** [MATUDI Digital Chaos portfolio](../../projects/matudi-digital-chaos/index.html)

## 2. Design principles

- **Bold hierarchy:** large display typography, clear section numbering, concise labels.
- **Editorial composition:** asymmetry and intentional whitespace; avoid generic centered-card layouts.
- **Controlled contrast:** a warm paper surface against near-black ink, punctuated by electric blue, acid yellow, and coral.
- **Functional playfulness:** motion and graphic accents support navigation or hierarchy; they must not obstruct content.
- **Responsive by design:** layouts must be deliberately adapted for narrow screens, not merely scaled down.
- **Product-first adaptation:** retain the design DNA while allowing product-specific information architecture, controls, and colors when usability or domain conventions require it.

## 3. Core design tokens

| Token | Value | Intended use |
|---|---|---|
| Paper | `#F2F0E9` | Main light surface |
| Ink | `#111113` | Primary text and dark surfaces |
| Electric Blue | `#254BFF` | Primary accent, links, emphasis |
| Acid Yellow | `#EAFF00` | High-attention accent and highlights |
| Coral | `#FF654F` | Secondary accent and expressive moments |
| Warm Line | `rgba(17,17,19,.20)` | Dividers and subtle borders |

### Typography

- **Display / UI:** Space Grotesk (weights 400–700).
- **Technical labels / metadata:** DM Mono (weights 400–500).
- Use tight tracking and compact line-height for display headlines.
- Use monospaced uppercase labels for indices, metadata, and status.
- Preserve readable body line-height; do not apply display typography settings to long-form content.

### Shape and surface language

- Mostly square or minimally rounded geometry.
- Pills reserved for tags and compact actions.
- Circular graphic stickers may be used as editorial accents.
- Fine borders, strong color fields, and occasional subtle grain/noise.
- Avoid excessive shadows, glassmorphism, and generic gradients; use them only when a product-specific case justifies the deviation.

## 4. Layout patterns

- Wide content container with a consistent horizontal gutter.
- Large hero area with an oversized headline and supporting metadata.
- Section headers use a small index/eyebrow paired with a strong display title.
- Asymmetric project grids are preferred over repetitive equal-card dashboards where appropriate.
- Dark sections can create deliberate visual rhythm between light sections.
- Contact or primary action areas should have a clear, high-contrast CTA.

## 5. Interaction and motion

Approved reference patterns:
- Subtle reveal-on-scroll for content sections.
- Short hover transitions on links, project tiles, and buttons.
- Marquee or ticker motion for decorative statements.
- Small floating graphic accents.
- Custom cursor only on fine-pointer devices; never rely on it for interaction.

Motion requirements:
- Respect `prefers-reduced-motion`.
- Avoid continuous animation that distracts from reading or drains mobile battery.
- Never hide essential content until an animation runs.
- Provide visible focus states and keyboard-operable controls.

## 6. Responsive behavior

- Desktop: preserve the editorial asymmetry and generous spacing.
- Tablet: reduce headline scale, gutters, and grid gaps without collapsing hierarchy.
- Mobile: use a single-column layout where needed, maintain readable type, simplify navigation, and remove custom cursor behavior.
- Test at narrow widths and with text zoom; no horizontal overflow is acceptable.

## 7. Accessibility and quality requirements

- Maintain WCAG contrast appropriate to text size and component role; verify accent combinations rather than assuming the palette is accessible.
- Use semantic HTML and logical heading order.
- All interactive elements must be keyboard accessible with visible focus.
- Provide accessible names for icon-only controls.
- Do not communicate state using color alone.
- Use reduced-motion fallbacks and preserve content when JavaScript is unavailable where practical.
- Optimize decorative effects and avoid unnecessary large assets or expensive animation loops.

## 8. Usage rules

**Use as the default foundation** for new MATUDI work unless the product's domain, audience, or usability requirements justify a documented variation.

Do not:
- blindly copy the portfolio's section structure into unrelated products;
- treat concept cards or placeholder content as real product capabilities;
- sacrifice readability or accessibility to preserve visual style;
- restyle an existing project without scope/approval.

Do:
- reuse tokens and typography where appropriate;
- benchmark the product against leading products in its own category;
- document intentional deviations and why they improve the product;
- keep this specification aligned with implementation.

## 9. Reference status

This specification records the visual language present in the first Digital Chaos portfolio implementation. It is a **design reference**, not a claim that every component has been audited, accessibility-tested, or production-validated.

**Official designation:** Design 01 — Digital Chaos.
