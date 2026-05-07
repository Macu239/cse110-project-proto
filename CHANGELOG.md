# Changelog

All notable changes to this project are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
Version numbers follow [Semantic Versioning](https://semver.org/).

---

## [Unreleased]

## [0.3.0] — 2026-05-06

### Added
- 10-stage dungeon progression system — each stage is a separate fight with a unique monster, name, and atmosphere
- `data/stages.json` — 10 stage definitions (HP, errors allowed, snippet weights, environment)
- `data/monsters.json` — monster roster with optional `imageSrc` field for developer-supplied images
- `assets/monsters/README.md` — contributor guide (format, facing, size requirements)
- `css/monsters.css` — CSS art variants for all 9 new monsters (goblin, skeleton, spider, slime, knight, wizard, lich, drake, shadow)
- `js/stageProgress.js` — `localStorage` wrapper for tracking completed stages
- `StageTransitionScreen` — "Stage Cleared" screen with 3-second countdown between stages
- `css/screens/stage-transition.css`
- Dungeon environment in arena: stone ceiling with JS-generated stalactites, cobblestone floor with grout-offset pattern, wall torches (CSS flame flicker), floor mist animation
- Environment tint overlays per stage via `data-env` attribute (forge, abyss, webs, cistern, throne, catacombs)
- Stage badge (Stage N/10) and monster name display in monster HUD
- Monster image rendering — `imageSrc` in JSON renders `<img>`; `null` renders CSS art (zero code changes to swap)
- Stage progress pips on entrance screen — filled squares for completed stages, persisted via `localStorage`
- `torch-flicker` and `mist-drift` keyframes in `animations.css`
- `setMonsterHitColor()` on `AnimationController` — sets `--hit-color` CSS property per monster
- `pickSnippetForStage()` in `snippets.js` — weighted difficulty pool per stage
- `Combat.reset(hp, errorsAllowed)` — extended signature supporting per-stage HP and error tolerance
- `ADR-004-stage-system.md` — documents progression architecture and trade-offs
- `tests/stageProgress.test.js` — 6 unit tests for `getCompleted / markCompleted / clearProgress`

### Changed
- `game.js` rewritten around `startStage(index)` — replaces `startGame()`, drives the full 10-stage loop
- `GameScreen` constructor now accepts `{ stageDef, monster }` — renders monster image or CSS art, builds stalactites, sets `data-env`
- `VictoryScreen` has two modes: `runComplete: true` shows rank badge + particle burst; `false` shows minimal stage-clear layout with "Continue" button
- `ScreenRouter` adds `'stage-transition'` route
- `onWrong()` in `game.js` now checks `this.combat.errorsAllowed` instead of hardcoded 3
- `combat.test.js` and `snippets.test.js` updated with new coverage

### Fixed
- `#arena` background upgraded from flat gradient to stone-wall depth gradient with vignette

## [0.2.0] — 2026-05-06

### Added
- `ScreenRouter` — each screen (entrance, game, victory, defeat) is now its own JS module with isolated HTML, CSS, and lifecycle (`mount / unmount / enter / exit`)
- `EntranceScreen` — staggered letter materialize animation on title, rules accordion (collapses on repeat visits via sessionStorage), idle spell orbit decoration
- `VictoryScreen` — rank badge (S/A/B/C) with CSS hexagon clip-path, 24-particle burst, stat count-up animation, clipboard share button
- `DefeatScreen` — CSS screen shake on entry, red vignette, fatal snippet callout (shows the snippet that triggered the loss), 0.8 s retry delay
- `loadCSS.js` — lazy stylesheet loader; each screen's CSS loaded on first visit and cached
- `colorExtractor.js` — regex-based parser for named, hex, rgb, hsl color values in snippet syntax
- `--spell-color` CSS custom property on `.spell` — spell glow, gradient, and orbit particles all react to the current snippet's color
- `setSpellColor()` on `AnimationController` — wired from `game.js` on every new snippet
- `getPhase()` on `Combat` — fight phases 1/2/3 based on HP percentage
- `pickSnippetForPhase()` in `snippets.js` — phase 1: easy only; phase 2: easy+medium; phase 3: all
- Phase transition flash overlay inside the arena (amber for phase 2, red for phase 3)
- 14 new snippets in `snippets.json` including 8 color-tagged entries with explicit `spellColor` field
- `colorExtractor.test.js` — 20 unit tests covering named, hex, rgb, hsl, and no-match cases
- `ADR-003-screen-architecture.md` — documents the module contract and trade-offs
- `css/screens/` directory with per-screen stylesheets

### Changed
- `index.html` stripped to `<div id="app">` + module bootstrap only
- `main.css` reduced to shared layout, button base, and stats panel
- `animations.css` updated: spell uses `--spell-color`, orbit particles color-reactive, new screen transition and phase overlay keyframes
- `game.js` rewritten to use `ScreenRouter` and `pickSnippetForPhase`; defeat routes back to entrance, victory replays directly
- `animations.js` constructor now accepts a `root` element (defaults to `document`) so it works after dynamic screen mount
- `ui.js` reduced to two exported utility functions (`renderHearts`, `renderMonsterHP`)
- `combat.test.js` and `snippets.test.js` updated with new coverage

### Fixed
- Duplicate-ID HTML anti-pattern removed — stats elements are now unique per screen module

## [0.1.0] — 2026-05-06

### Added
- Full game loop: start → combat → victory/defeat
- CSS Demon monster built entirely from CSS (no images)
- Spell projectile with live CSS styling applied as the player types
- Orbit particle effect on active spell
- Monster float, hit-recoil, and charge-attack animations
- Player HUD with 3-heart system and per-snippet error pips
- Hint toggle (show/hide target syntax)
- Score summary screen: accuracy %, spells cast, elapsed time
- 22 snippets across `css-property`, `css-selector`, and `html-tag` categories
- Cyberpunk color theme via CSS custom properties
- Scanline overlay for atmosphere
- Mobile-responsive layout (375 px viewport)
- JSDoc comments on every exported function and class
- Unit tests for `Combat` and snippet utilities (plain JS, no framework)
- ADRs for tech stack and snippet format decisions
- README with setup, how-to-play, and GenAI disclosure
