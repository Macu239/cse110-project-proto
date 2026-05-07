# ADR-004: 10-Stage Progression System

## Status

Accepted

## Context

v0.2 had a single fight that reset on every win or loss. There was no arc, no escalating difficulty, and no reason for a player to return after winning once. The progression system needed to:

1. Give players a clear dungeon narrative (10 stages, each with a named encounter)
2. Scale difficulty deliberately across the full run
3. Persist completion state across sessions
4. Allow developers to swap CSS art for real monster images without code changes

## Decision

### Stage Definitions in JSON

All stage config lives in `data/stages.json` — a 10-element array with HP, `errorsAllowed`, snippet weights, and environment fields. This means changing difficulty requires only a JSON edit, not a code change. `data/monsters.json` holds the monster roster with an optional `imageSrc` field.

### `pickSnippetForStage()` — Weighted Pool

Each stage specifies `snippetWeights: { easy, medium, hard }` as relative integers. The picker builds a weighted pool by repeating each difficulty's snippet list N times, then samples uniformly. This replaces the phase-based picker for cross-stage selection. The phase system (easy → medium → hard within a single fight) is preserved but now acts as a secondary constraint on top of the stage weights.

### `Combat.reset(hp, errorsAllowed)`

The `reset()` signature now accepts both HP and errors-allowed. Stages 1–6 use 3 errors; stages 7–10 use 2. This is the primary difficulty ratchet in the late game.

### Stage Progress in `localStorage`

Completed stage indices (0-based) are stored as a JSON array in `wdd-completed`. `stageProgress.js` exports `getCompleted / markCompleted / clearProgress`. The entrance screen reads this on mount and renders filled pips for completed stages.

### Monster Image System

`imageSrc: null` in `monsters.json` → `GameScreen._monsterHTML()` renders CSS art using the monster's `cssArtClass`. Setting `imageSrc: "/assets/monsters/goblin.png"` renders an `<img>` instead. No code changes required — only a JSON edit and a file drop.

### Stage-to-Stage Flow

```
EntranceScreen
  → startStage(0)
    → GameScreen (stage 1)
      → win → VictoryScreen (stage-clear mode)
        → StageTransitionScreen
          → startStage(1)
      → win (stage 10) → VictoryScreen (run-complete mode)
      → lose → DefeatScreen
        → onRestart: startStage(currentStageIndex)  ← same stage
```

## File Map

```
data/stages.json             ← 10 stage definitions
data/monsters.json           ← monster roster + imageSrc
assets/monsters/             ← PNG/WebP drop folder
assets/monsters/README.md    ← contributor guide
css/monsters.css             ← CSS art per monster class
js/stageProgress.js          ← localStorage wrapper
js/screens/StageTransitionScreen.js
css/screens/stage-transition.css
```

## Consequences

**Positive**

- Difficulty is fully data-driven — adding, reordering, or tuning stages requires only JSON edits
- Monster images are opt-in — developers can add art without modifying JS
- Stage progress persists across sessions; losing mid-run retries the same stage (not stage 1)
- CSS art fallback means the game ships fully playable before any pixel art exists

**Negative**

- `startStage()` fetches `monsters.json` each call — acceptable for a static local server but wasteful; caching would improve this
- The 10-stage count is hard-coded in `VictoryScreen` template and `EntranceScreen` pips; adding an 11th stage requires touching both
- `localStorage` is unavailable in certain privacy modes; `stageProgress.js` silently returns `[]` on read failure (acceptable degradation)
