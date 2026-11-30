# MATUDI Web Studio

A lightweight, bilingual (Arabic RTL / English LTR) portfolio and three business website concepts.

## Routes
- `index.html` — studio portfolio, services, process and contact CTA.
- `electronics.html` — VOLT electronics storefront concept.
- `restaurant.html` — SAJ & SALT restaurant concept.
- `fashion.html` — NØR fashion boutique concept.
- `studio.css` / `studio.js` — shared responsive design system and language/WhatsApp behavior.

## Run locally
Open `index.html` in a browser or serve the repository root with any static HTTP server. No build step or dependencies are required.

## Before client use
1. Set the business WhatsApp number in `studio.js` and update every static `wa.me` URL in the HTML pages to the same international digits (country code included; no +, spaces or punctuation). The static URLs keep contact links working if JavaScript is unavailable.
2. Replace concept names, fictional products, sample prices, opening hours, address, and copy with client-approved details.
3. Replace CSS-created concept artwork with licensed client/product photography where appropriate.
4. Add the client's real privacy/contact information and verify all links.
5. A production online store requires a secure server-side order/payment system; these static demos are catalogue/enquiry prototypes only.

## MATUDI PES v1.2.0 readiness
- Required: UI/UX; static hosting/HTTPS; privacy and data minimization; responsive accessibility; safe link handling; accurate content.
- Optional: analytics (not included), database (not needed for static concepts), authentication/authorization (not needed), email delivery, payment processing, user accounts, backups/monitoring beyond host-level static availability.
- Not applicable: API secrets and privileged server endpoints; no server code or credentials are included.
- Contact CTA opens WhatsApp with a prefilled message. No payment, account, form submission, or order persistence is implemented.

## Release status
Prototype / portfolio preview. Not a production e-commerce platform. Verify WhatsApp destination, final client content, keyboard/mobile behavior and real deployment before presenting a client-specific site as live.
