/**
 * @fileoverview Snippet loading and selection utilities for Web Dev Dungeon.
 */

/**
 * Fetches and parses the snippet library from a JSON file.
 * @param {string} url - Path to the snippets JSON file.
 * @returns {Promise<Array<Object>>} Parsed array of snippet objects.
 */
export async function loadSnippets(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load snippets: ${response.status}`);
  }
  return response.json();
}

/**
 * Picks a random snippet from the library, avoiding immediate repeats when possible.
 * @param {Array<Object>} snippets - Full snippet library.
 * @param {string|null} [lastId=null] - ID of the most recently used snippet.
 * @returns {Object} A snippet object.
 */
export function pickSnippet(snippets, lastId = null) {
  if (snippets.length === 0) {
    throw new Error('Snippet library is empty');
  }
  const pool = snippets.length > 1
    ? snippets.filter((s) => s.id !== lastId)
    : snippets;
  const index = Math.floor(Math.random() * pool.length);
  return pool[index];
}

/**
 * Filters snippets by category.
 * @param {Array<Object>} snippets - Full snippet library.
 * @param {string} category - Category name (e.g. "css-property").
 * @returns {Array<Object>} Filtered snippet array.
 */
export function filterByCategory(snippets, category) {
  return snippets.filter((s) => s.category === category);
}

/**
 * Filters snippets by difficulty.
 * @param {Array<Object>} snippets - Full snippet library.
 * @param {string} difficulty - Difficulty string ("easy" | "medium" | "hard").
 * @returns {Array<Object>} Filtered snippet array.
 */
export function filterByDifficulty(snippets, difficulty) {
  return snippets.filter((s) => s.difficulty === difficulty);
}

/** Difficulties unlocked per fight phase. */
const PHASE_DIFFICULTIES = {
  1: ['easy'],
  2: ['easy', 'medium'],
  3: ['easy', 'medium', 'hard'],
};

/**
 * Picks a snippet appropriate for the current fight phase.
 * Falls back to the full library if the phase pool is empty.
 * @param {Array<Object>} snippets - Full snippet library.
 * @param {1|2|3} phase - Current fight phase from Combat.getPhase().
 * @param {string|null} [lastId=null] - ID of the most recently used snippet to avoid repeats.
 * @returns {Object} A snippet object.
 */
export function pickSnippetForPhase(snippets, phase, lastId = null) {
  const allowed = PHASE_DIFFICULTIES[phase] ?? PHASE_DIFFICULTIES[3];
  const pool    = snippets.filter((s) => allowed.includes(s.difficulty));
  return pickSnippet(pool.length > 0 ? pool : snippets, lastId);
}

/**
 * Builds a weighted pool from stage difficulty weights and picks a snippet.
 * Weight values are relative — e.g. { easy: 2, medium: 8, hard: 0 } gives 20% easy / 80% medium.
 * @param {Array<Object>} snippets - Full snippet library.
 * @param {{ easy: number, medium: number, hard: number }} weights
 * @param {string|null} [lastId=null]
 * @returns {Object} A snippet object.
 */
export function pickSnippetForStage(snippets, weights, lastId = null) {
  const pool = [];
  for (const [diff, weight] of Object.entries(weights)) {
    if (weight <= 0) continue;
    const matching = snippets.filter((s) => s.difficulty === diff);
    for (let i = 0; i < weight; i++) pool.push(...matching);
  }
  if (pool.length === 0) return pickSnippet(snippets, lastId);
  return pickSnippet(pool, lastId);
}
