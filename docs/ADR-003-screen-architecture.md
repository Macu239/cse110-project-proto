# ADR-003: Screen Module Architecture

## Status

Accepted

## Context

v0.1 had a single `UI` class that owned all four screens and `index.html` contained all screen HTML as hidden `<div>` blocks. This created three problems:

1. A bug in the defeat screen's DOM query could silently break the victory screen — no isolation.
2. Adding a screen-specific animation required knowing the internals of the entire `UI` class.
3. All screen CSS lived in one `main.css` file — impossible to work on one screen without risking regressions in others.

## Decision

Each screen is a self-contained ES module under `js/screens/`. Every screen implements a four-method contract:

| Method | Purpose |
|---|---|
| `mount(container)` | Loads its CSS via `loadCSS.js`, injects its HTML template, caches DOM refs |
| `unmount()` | Cleans up event listeners, nulls the root reference |
| `enter()` | Plays enter transition, returns a Promise |
| `exit()` | Plays exit transition, returns a Promise |

`ScreenRouter.go(name, data)` is the only component that knows all four screens exist. It calls `exit()` + `unmount()` on the current screen, then `mount()` + `enter()` on the next one, and returns the new screen instance.

`index.html` contains only `<div id="app"></div>`. All screen HTML is injected dynamically via template strings in each screen module.

Screen-specific CSS lives in `css/screens/` and is loaded on first visit via `loadCSS.js` (a Set-backed singleton that prevents duplicate `<link>` injections).

## File Map

```
js/ScreenRouter.js            ← creates screens, drives transitions
js/screens/EntranceScreen.js  ← title, rules accordion, idle orbit
js/screens/GameScreen.js      ← arena, HUD, binds back to game.js
js/screens/VictoryScreen.js   ← rank badge, particles, count-up
js/screens/DefeatScreen.js    ← shake, vignette, fatal callout
js/loadCSS.js                 ← lazy stylesheet loader
css/screens/entrance.css
css/screens/game-screen.css
css/screens/victory.css
css/screens/defeat.css
```

## Consequences

**Positive**

- Each screen is independently testable; deleting one cannot break another
- Screen-specific CSS is only loaded when that screen is first visited
- Adding a new screen requires zero changes to existing screens or `index.html`
- `game.js` speaks to `GameScreen` through a stable method contract — the DOM layout of the arena is irrelevant to game logic

**Negative**

- First visit to each screen incurs a CSS network request (mitigated by `loadCSS` caching and the fact that all sheets are tiny)
- Template strings in JS are less discoverable than HTML files; contributors must look inside the screen module to understand the DOM structure
- The four-method contract is informal (no interface enforcement in plain JS) — a missing `exit()` would cause a runtime error, not a build-time error
