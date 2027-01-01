# MATUDI: ROPE LAB — Master Game Engineering Specification

**Project:** MATUDI Game Studio  
**Game:** ROPE LAB  
**Tagline:** THINK. CUT. DISCOVER.  
**Document type:** Implementation specification  
**Target:** Mobile-first browser game, also playable on desktop

---

## 0. Mission and delivery rules

Build a complete, playable 2D physics puzzle game inspired by the *rope-cutting puzzle genre*. Do not copy protected characters, artwork, level layouts, sounds, branding, or other distinctive assets from existing games. Create an original identity, character, art, level layouts, and audio.

Do not deliver a static mockup or a menu-only prototype. Implement and validate the core game loop first, then expand content. Never claim a feature or level is complete unless it exists and has been tested. If the full scope cannot be completed in one pass, deliver a working vertical slice and continue in clearly identified batches.

**Primary loop:** cut one or more ropes → candy moves under physics → collect stars → deliver candy to the character → evaluate the result → unlock progression.

## 1. Game concept

- An original cute character waits for candy.
- Candy is suspended by ropes and affected by gravity, momentum, and collisions.
- The player cuts ropes using touch gestures or a mouse.
- Players aim to feed the character and collect up to three stars per level.
- Levels introduce mechanics gradually and combine them in increasingly interesting ways.

Initial mechanics:
- Rope cutting and attachment points
- Gravity, momentum, and collision
- Collectible stars
- Bubbles and buoyancy
- Air blowers
- Moving platforms and obstacles
- Switches and gates
- Portals
- Timed hazards
- Optional challenge objectives

Every mechanic must have predictable rules and clear visual communication.

## 2. Content and progression

Target **100 genuinely playable levels**, arranged as 10 worlds with 10 levels each:

1. Training Lab
2. Forest Mystery
3. Crystal Cave
4. Neon Factory
5. Frozen World
6. Gravity Lab
7. Mechanical City
8. Space Station
9. Dark Dimension
10. Ultimate Challenge

Requirements:
- Each level has a distinct, intentional puzzle layout—not merely a cosmetic reskin.
- Introduce mechanics through short interactive teaching moments.
- Increase difficulty gradually and fairly.
- Reuse mechanics in new combinations rather than relying on random difficulty.
- Unlock levels sequentially; allow replay of completed levels.
- Provide world selection, level selection, progress indicators, and completion summaries.
- Record stars, best result, and completion status per level.
- Include optional challenge goals where appropriate.

**Content integrity:** Do not label the game as containing 100 finished levels unless all 100 are implemented and individually validated. If necessary, ship in batches (for example, 10 polished levels per world) and clearly report what is complete.

## 3. Physics and gameplay engineering

Choose a suitable 2D physics solution, such as Matter.js, only after considering browser support, performance, and offline packaging.

Implement:
- Stable gravity and collision behavior
- Rope constraints and reliable cutting
- Candy movement and momentum
- Star pickup and trigger detection
- Bubble movement and buoyancy
- Moving hazards and platforms
- Deterministic or controlled behavior where practical
- Clear win, fail, restart, and pause states

Define physics parameters centrally. Avoid frame-rate-dependent simulation. Use a fixed or bounded physics timestep and interpolate rendering if needed. Handle simultaneous cuts, rapid input, object overlap, off-screen objects, and interrupted animations.

## 4. Level architecture and validation

Use data-driven level definitions. Keep level content separate from engine code so designers can add and tune levels without rewriting core systems.

Each level definition should include:
- Stable unique ID and world/level index
- Physics objects, positions, dimensions, and constraints
- Mechanic configuration
- Star positions and objectives
- Win/fail conditions
- Expected solution metadata or a validated solution path
- Difficulty tag and optional author notes

Build a validation framework that checks:
- Schema validity and missing references
- Invalid or overlapping placements where prohibited
- Unreachable candy and stars
- Impossible or contradictory win conditions
- Softlocks and out-of-bounds states
- Duplicate or near-duplicate layouts using a level fingerprint
- At least one known successful solution for each level

Do not claim that an automated solver proves a level solvable unless a real solver is implemented and its limitations are documented. Use a combination of automated checks, recorded solution paths, and actual playtesting. Keep a per-level validation report.

## 5. Scoring, hints, and economy

### Three-star scoring
Use clear, documented criteria. Scoring may consider stars collected, rope cuts, time, or optional objectives, but must not punish players unpredictably. Show why a star was earned or missed.

### Hint system
- Provide progressive contextual hints.
- Reveal guidance in stages rather than immediately showing the complete solution.
- Hints may consume an in-game currency, but must never be mandatory to progress.
- Avoid hints that contradict the actual physics or level configuration.

### Economy and rewards
- Add coins or another simple in-game currency.
- Reward level completion, achievements, and optional challenges.
- Allow cosmetic character skins and visual customizations.
- Keep the game fair; no pay-to-win mechanics and no real-money purchase requirement.
- Balance rewards so progression cannot be permanently blocked by spending.

## 6. Character, art direction, and audio

**Art direction:** premium, colorful 2D cartoon with a coherent original visual identity.

Create:
- Original character design with expressive eyes and readable emotions
- Distinct backgrounds and palettes for all 10 worlds
- Clear candy, rope, star, hazard, and interaction silhouettes
- Smooth idle, anticipation, eating, celebration, and failure animations
- Rope-cut, star-collection, candy-trail, and completion effects
- Polished menus, transitions, buttons, and HUD

Avoid generic placeholder graphics, excessive visual clutter, and effects that obscure gameplay.

Audio:
- Separate music and sound-effect controls
- Distinct sounds for cutting, collecting, collision, success, and failure
- World-specific music or variations where practical
- Respect browser audio autoplay restrictions; start audio only after user interaction
- Provide mute and volume settings

## 7. UX, accessibility, and platform support

- Responsive layout for Android phones, tablets, and desktop browsers
- Touch-first rope cutting with forgiving hit detection
- Mouse support
- Fullscreen support where available
- Pause, resume, restart, settings, and level navigation
- Readable UI at common mobile resolutions
- Avoid relying on color alone to communicate hazards or state
- Reduced-motion option and adjustable audio
- Handle resize, orientation changes, browser focus loss, and interrupted input
- Prevent accidental navigation or destructive progress reset

## 8. Save system and offline behavior

- Autosave completed levels, stars, coins, settings, and unlocked content.
- Version the save schema and provide safe migrations.
- Handle malformed or corrupted save data without crashing.
- Provide a reset-progress option with explicit confirmation.
- Avoid losing progress when a tab closes unexpectedly.

**Offline requirement:** after the game and its assets have been loaded or installed locally, gameplay must not depend on a live CDN or remote runtime asset. Bundle or locally package all required libraries, fonts, images, and audio. If a dependency cannot legally or technically be bundled, document the limitation and provide a compliant alternative.

## 9. Technical architecture

Use a maintainable browser-game stack. Candidate technologies:
- HTML5, CSS, JavaScript
- Canvas or Phaser 3 for rendering and scene management
- A suitable 2D physics library where justified
- LocalStorage or IndexedDB for local progress

Choose the simplest architecture that satisfies the requirements; do not add dependencies without a reason.

Separate responsibilities into modules such as:
- Game/bootstrap and scene lifecycle
- Renderer and animation
- Physics and rope interaction
- Level data and level manager
- Input manager
- Audio manager
- Save/progression manager
- UI and accessibility
- Effects and object pooling
- Validation and test utilities

Use clear interfaces, consistent naming, error handling, and documented configuration. Keep level data declarative.

## 10. Performance and reliability

Target 60 FPS on supported devices, while documenting the actual test devices and measured results.

- Use a fixed or bounded physics timestep.
- Pool repeated particles and short-lived effects.
- Avoid unnecessary allocations in update loops.
- Clean up event listeners, timers, audio nodes, and scene resources.
- Cap particle counts and handle low-performance devices gracefully.
- Optimize image/audio sizes and loading.
- Avoid excessive physics bodies and expensive collision checks.
- Measure frame time and memory where tools permit; do not invent benchmark results.

## 11. Quality assurance

Create and run tests for:
- Rope cutting and constraint removal
- Physics stability and collision edge cases
- Star collection and scoring
- Win/fail/restart/pause flows
- Level schema and level validation
- Save/load, migration, and corrupted saves
- Rapid and simultaneous touch inputs
- Resize and orientation changes
- Audio behavior and mute settings
- Progression and unlock rules

Test representative devices and browsers, including mobile touch and desktop mouse. Include automated browser/E2E tests when tooling is available.

Provide a QA report separating:
- Passed tests with evidence
- Failed tests and root causes
- Not tested / blocked items
- Known limitations

## 12. Development sequence and acceptance gates

### Phase 0 — Repository and architecture audit
Inspect the actual repository, current branch, build system, dependencies, assets, and existing code. Report facts from the repository only. Do not overwrite or replace existing work blindly. Identify risks and propose the smallest safe implementation plan.

### Phase 1 — Playable vertical slice
Implement the game loop, one character, candy, rope cutting, physics, stars, win/fail, restart, and a small set of polished tutorial levels. Validate on desktop and touch input.

### Phase 2 — Core systems
Add level data architecture, progression, save system, scoring, hints, audio, settings, and validation.

### Phase 3 — Content production
Build the 10 worlds and 100 levels in batches. Validate and playtest each batch before marking it complete.

### Phase 4 — Polish and release checks
Finish art, animation, audio, accessibility, performance, offline packaging, and browser/device QA.

A phase is not complete merely because code was written. It must pass its acceptance criteria and have evidence.

## 13. Final delivery

Deliver:
1. Complete source code and project structure
2. Required original assets and licenses/attributions
3. Actual playable preview
4. Data-driven level set and level validation report
5. Save/progression system
6. Mobile and desktop support
7. Offline dependency and asset packaging
8. Technical documentation and run/build instructions
9. QA report with verified and unverified items
10. Known issues and next steps

## 14. Engineering discipline

- Inspect before modifying.
- Preserve existing working behavior unless a change is justified.
- Prefer small, reviewable changes.
- Do not fabricate test results, performance numbers, assets, or completion status.
- Do not mark the project Production Ready without evidence across applicable readiness and QA gates.
- Explain trade-offs and rejected alternatives briefly.
- If requirements conflict, prioritize correctness, playability, accessibility, and maintainability over feature count.

**Definition of success:** a responsive, enjoyable, original rope-cutting puzzle game with stable physics, meaningful levels, reliable progression, and transparent test evidence—not simply a large number of generated screens.
