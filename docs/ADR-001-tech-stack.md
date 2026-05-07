# ADR-001: Technology Stack

## Status

Accepted

## Context

Web Dev Dungeon is a browser-based typing RPG game for a university software engineering course (CSE 110). The project is delivered as a static site with no server-side component. We need a stack that:

- Runs fully offline (local `file://` with a static server, or GitHub Pages)
- Has zero build-time complexity so any contributor can clone and start immediately
- Keeps all game logic reviewable with no opaque compiled output
- Satisfies the course requirement of avoiding frameworks

## Decision

Use **vanilla HTML5, CSS3, and ES2020 JavaScript** with no frameworks, no npm packages, and no build tools.

Specific choices:

| Concern | Decision |
|---|---|
| Markup | Semantic HTML5 elements (`<code>`, `<section>`, `<kbd>`) |
| Styling | CSS custom properties for theming; `@keyframes` for all animations |
| Logic | ES modules (`import`/`export`); no bundler |
| Data | `fetch()` against a local JSON file (`/data/snippets.json`) |
| Tests | Plain `node --experimental-vm-modules` — no Jest/Vitest |
| Deployment | GitHub Pages (static) |

## Consequences

**Positive**

- Zero install friction — open `index.html` in a local server and play
- All source is human-readable; no source maps needed
- Aligns with course constraints

**Negative**

- No hot-reload; refresh manually during development
- `fetch()` requires a local HTTP server (e.g. `npx serve .`) — opening `index.html` as a `file://` URL will fail due to CORS restrictions on Fetch from the filesystem
- No TypeScript — JSDoc comments carry the type information instead
