# ADR-002: Snippet Data Format

## Status

Accepted

## Context

The game needs a library of CSS/HTML typing challenges that can be:

- Loaded at runtime without a build step
- Extended by contributors without touching game logic
- Filtered by category and difficulty at runtime

We considered embedding snippets directly in JavaScript as an array literal, but that couples content to code and makes future "snippet packs" harder to distribute.

## Decision

Store all snippets in a single JSON file at `/data/snippets.json`. Each entry follows this schema:

```json
{
  "id":          "css-001",
  "syntax":      "display: flex;",
  "category":    "css-property",
  "difficulty":  "easy",
  "description": "Sets element to flexbox layout"
}
```

Field rules:

| Field | Type | Values |
|---|---|---|
| `id` | `string` | Unique. Prefix matches category: `css-`, `sel-`, `html-` |
| `syntax` | `string` | Exact string the player must type (case-sensitive, spaces matter) |
| `category` | `string` | `css-property` \| `css-selector` \| `html-tag` |
| `difficulty` | `string` | `easy` \| `medium` \| `hard` |
| `description` | `string` | Plain-English explanation shown to the player |

The file is loaded once at game start via `fetch()` and cached in memory for the session.

## Consequences

**Positive**

- Contributors can add snippets by editing one JSON file
- Future "packs" can be separate JSON files loaded on demand
- `filterByCategory` and `filterByDifficulty` work generically against the schema

**Negative**

- `fetch()` requires a local HTTP server (see ADR-001)
- All snippets load upfront; a very large file would slow the initial load (not a concern at the current scale of ~20–50 entries)
- No schema validation at runtime — a malformed entry will surface as a runtime error when that snippet is selected
