# MATUDI: ROPE LAB — Game Requirements

**Studio:** MATUDI GAME STUDIO  
**Game title:** MATUDI: ROPE LAB  
**Tagline:** THINK. CUT. DISCOVER.  
**Product type:** 2D physics puzzle game  
**Reference:** Rope-cutting puzzle games such as Cut the Rope, used only as gameplay inspiration. All characters, artwork, sounds, level layouts, names, and branding must be original.

---

## 1. What we want to play

Create a complete, fun, polished puzzle game where the player cuts ropes to guide a piece of candy into the mouth of a cute original character.

The main experience should be immediately understandable:
1. The player sees candy hanging from one or more ropes.
2. The player cuts ropes by swiping or tapping.
3. Gravity and the level's objects move the candy.
4. The player tries to collect stars and feed the character.
5. The level ends with a clear result and rewards.
6. The next level becomes available.

The game should feel responsive, satisfying, charming, and easy to understand, but increasingly challenging.

## 2. Levels and worlds

We want **many levels: target 100 complete, playable levels**.

Organize them into 10 themed worlds with 10 levels each:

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
- Each level should be a real puzzle with a clear objective and a valid solution.
- Levels should introduce new ideas gradually.
- Later levels should combine mechanics in creative ways.
- Do not make 100 copies with only different colors or object positions.
- Include a satisfying difficulty curve: teach, reinforce, then challenge.
- Let players replay any unlocked level.
- Show which levels are completed and how many stars were earned.
- If all 100 levels cannot be completed to a good standard in the first delivery, deliver a smaller complete and polished set first, then expand in batches. Never fill the game with broken or fake levels just to reach 100.

## 3. Gameplay mechanics

Core mechanics:
- Cuttable ropes.
- Candy affected by gravity and movement.
- Stars that can be collected.
- A character that eats the candy when it reaches the correct area.
- Clear success and failure conditions.
- Restart and pause.

Add new mechanics progressively where they improve puzzle variety, for example:
- Bubbles that lift candy.
- Air currents or blowers.
- Moving platforms.
- Switches and doors.
- Portals.
- Timed obstacles.
- Hazards that require careful timing.

Do not add a mechanic only for decoration. Every mechanic must be understandable, fair, and useful in puzzle design.

## 4. Goals, stars, and rewards

- Each level should award up to three stars.
- The player should understand why stars were earned or missed.
- Reward skill and smart solutions without making the game frustrating.
- Add coins or another simple reward earned through play.
- Add optional achievements and challenges if they improve replay value.
- Allow players to unlock cosmetic character looks or other harmless visual rewards.
- Do not require real-money purchases.
- Do not make hints or currency mandatory to finish a level.

## 5. Hints and difficulty

- Provide optional hints when a player is stuck.
- Hints should guide the player gradually instead of instantly giving away the full solution.
- Keep early levels friendly and instructional.
- Make difficult levels challenging but fair.
- Avoid puzzles that depend on random, unpredictable physics.
- Make failure understandable and restarting quick.

## 6. Character and visual direction

Create an original, memorable, cute character with personality. Do not copy the character or distinctive visual identity of another game.

Desired visual style:
- Colorful, polished 2D cartoon.
- Clean composition and readable objects.
- Expressive character animations.
- Attractive backgrounds that make each world feel different.
- Smooth rope-cutting and candy movement effects.
- Satisfying star collection and level-completion effects.
- Clear visual distinction between interactive objects, hazards, and decorations.
- Menus and gameplay should look like parts of the same finished game.

The character should react to gameplay: idle, watch the candy, celebrate when fed, and show a suitable reaction when the player fails.

## 7. Sound and feel

- Add suitable music and sound effects.
- Include distinct sounds for cutting ropes, collecting stars, feeding the character, winning, and failing.
- Allow music and sound effects to be muted independently.
- Keep sound pleasant and avoid repetitive or irritating effects.
- The game must remain playable with sound disabled.

## 8. Screens and player experience

Include:
- Main menu.
- World selection.
- Level selection.
- Gameplay screen.
- Pause menu.
- Settings.
- Level completed screen.
- Level failed/retry screen.
- Progress and star display.

Make the controls obvious. Players should be able to start playing quickly without reading a long manual. Keep navigation simple and avoid unnecessary menus.

## 9. Mobile, desktop, and screen orientation

The game must work on:
- Android phones.
- Tablets.
- Desktop and laptop browsers.

Support **both portrait and landscape orientation**:
- The layout must adapt cleanly when the device rotates.
- Gameplay objects and controls must remain visible and usable.
- Do not stretch the game or crop important content.
- Touch gestures must feel accurate on phones and tablets.
- Mouse input must work on desktop.
- Buttons must be large enough for touch.
- Handle different screen sizes and browser resizing.

## 10. Saving and offline play

- Save progress automatically.
- Remember completed levels, stars, rewards, and settings.
- Keep progress after closing and reopening the game.
- Provide a clearly labelled reset-progress option with confirmation.
- The game should be playable offline after its files and assets have been loaded or installed.
- Do not make the player depend on an internet connection during normal gameplay.

## 11. Quality expectations

We care about the actual playing experience, not technical complexity or impressive-sounding architecture.

Before calling the game complete:
- Check that the controls work on touch and mouse.
- Check that ropes can be cut reliably.
- Check that candy, stars, and obstacles behave correctly.
- Check that every included level can be completed.
- Check that winning, failing, restarting, and pausing work.
- Check that progress is saved and restored.
- Check both portrait and landscape layouts.
- Check that the game runs smoothly on ordinary phones and desktop browsers.
- Fix obvious visual, gameplay, and usability problems.

Do not claim something has been tested unless it was actually tested. Tell us plainly what works, what is unfinished, and what has not been tested.

## 12. Creative and technical freedom

**The developer/AI is responsible for all engineering decisions.**

Choose the appropriate engine, programming language, physics implementation, project structure, rendering approach, assets pipeline, and development workflow. Design the architecture and implementation plan independently.

Do not follow a prescribed technology stack just because this document does not specify one. Select what best achieves a stable, maintainable, responsive, and enjoyable game.

The developer should:
- Inspect the existing project before changing it.
- Preserve useful existing work.
- Make sensible technical decisions without asking the user to choose implementation details.
- Explain only important trade-offs in plain language.
- Avoid unnecessary systems, dependencies, and complexity.
- Prioritize a working, enjoyable game over excessive architecture or documentation.

## 13. What we expect to receive

Deliver a real playable game, not just a plan or visual mockup.

The delivery should include:
- A working game with a polished first release.
- Many complete levels, targeting 100.
- All necessary game assets.
- Working progress saving.
- Touch and mouse controls.
- Portrait and landscape support.
- Offline gameplay after installation/loading.
- A playable preview or link.
- A short explanation of controls and how to play.
- A concise honest list of tested features and known issues.

**Final priority:** Make a game we can open and enjoy playing. Keep the engineering decisions in the developer's hands. Our job is to define the experience we want; the developer's job is to build it properly.
