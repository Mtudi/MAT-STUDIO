# English, One Idea at a Time

A small, mobile-first English-learning companion built around **Crash Course Philosophy #1 — “What is Philosophy?”**. The philosophy topic is the listening material; the product outcome is English improvement.

## Product brief
- Audience: an adult English learner; exact CEFR level is not known, so the lesson is scaffolded around A2–B1 with stretch vocabulary.
- Primary journey: watch once → replay and notice language → learn vocabulary and phrases → review reusable grammar → complete comprehension and gap-fill practice → speak aloud.
- Languages: English-first interface with Arabic explanations and a language toggle.
- Devices: mobile-first, Android browser and desktop.
- Constraints: static HTML/CSS/JS, no framework/build step, no login, no paid APIs, no analytics, no advertising, no tracking, no backend.
- Persistence: learning progress stored locally in the learner's browser using localStorage; it is not synced across devices.
- Media: embeds the original YouTube video using youtube-nocookie.com; video and captions remain hosted by YouTube.
- Content: original language-learning notes and paraphrased explanations based on the public transcript. No full transcript is republished.

## Architecture
One static `index.html` with inline CSS and JavaScript. No server-side data, secrets, accounts, or database are needed. Browser speech synthesis is optional and feature-detected. Google Fonts is a progressive enhancement with system-font fallbacks.

## 14-layer readiness matrix
| # | Layer | Classification | Reason |
|---|---|---|---|
| 1 | Authentication | Not applicable | No accounts or private user data. |
| 2 | Authorization | Not applicable | No protected resources or roles. |
| 3 | Secrets management | Not applicable | No API keys or server secrets. |
| 4 | Hosting & infrastructure | Required | Static hosting via Vercel; deployment and rollback are relevant. |
| 5 | Domain & HTTPS | Required | Public shareable learning page must be served over HTTPS. |
| 6 | Rate limiting & abuse controls | Not applicable | No public API, login, or expensive server operation. |
| 7 | Logging | Optional | No application backend; avoid collecting learner activity. Hosting provider logs are outside app code. |
| 8 | Monitoring & alerts | Optional | Static low-risk page; platform deployment status is sufficient for initial release. |
| 9 | Backup & recovery | Required | GitHub is source of truth; commits provide version history and rollback. |
| 10 | Payments | Not applicable | No payments. |
| 11 | Email services | Not applicable | No email or account flows. |
| 12 | Privacy & data protection | Required | Minimize data; local-only progress; disclose YouTube/Google Fonts third-party requests. No analytics or tracking. |
| 13 | Database architecture | Not applicable | No server database; localStorage is a small convenience store, not a system of record. |
| 14 | UI/UX | Required | Core product is the learning experience; responsive, accessible, bilingual interactions must work. |

## Acceptance criteria
- Video embeds and opens the original source.
- Vocabulary tabs render all 18 entries; speech buttons are feature-detected; learned state persists locally.
- Three comprehension questions provide one-time feedback; gap-fill checks the expected answer.
- Arabic/English toggle changes the interface direction and translated strings.
- Progress indicator reflects vocabulary and completed practice.
- Layout reflows at 320px and wider; keyboard focus is visible; reduced motion is respected.
- No account, backend, payment, analytics, tracking, or paid service.

## QA status
- Source committed to GitHub: see repository history.
- Not yet independently verified in a real browser or Playwright at initial commit.
- External dependencies: YouTube embed, Google Fonts, and browser speech synthesis; all have graceful fallbacks except video playback itself.
- Release classification: Beta until live deployment and browser checks are complete.

## Source
Video: https://www.youtube.com/watch?v=1A_CAkYt3GY  
Transcript reference: https://nerdfighteria.info/v/1A_CAkYt3GY/
