/**
 * @fileoverview Unit tests for snippet utilities — plain JS assertions, no framework.
 * Run with: node --experimental-vm-modules tests/snippets.test.js
 */

import { pickSnippet, pickSnippetForPhase, pickSnippetForStage, filterByCategory, filterByDifficulty } from '../js/snippets.js';

let passed = 0;
let failed = 0;

function assert(desc, condition) {
  if (condition) { console.log(`  ✓ ${desc}`); passed++; }
  else           { console.error(`  ✗ ${desc}`); failed++; }
}

function suite(label) { console.log(`\n${label}`); }

const library = [
  { id: 'css-001', syntax: 'display: flex;',        category: 'css-property', difficulty: 'easy',   description: 'Flex' },
  { id: 'css-002', syntax: 'opacity: 0.5;',         category: 'css-property', difficulty: 'easy',   description: 'Opacity' },
  { id: 'css-003', syntax: 'box-shadow: 0 0 10px red;', category: 'css-property', difficulty: 'medium', description: 'Shadow' },
  { id: 'css-004', syntax: 'grid-template-columns: repeat(3, 1fr);', category: 'css-property', difficulty: 'hard', description: 'Grid' },
  { id: 'sel-001', syntax: 'a:hover',               category: 'css-selector', difficulty: 'medium', description: 'Hover' },
  { id: 'html-001', syntax: '<p></p>',              category: 'html-tag',     difficulty: 'easy',   description: 'Paragraph' },
  { id: 'html-002', syntax: '<div></div>',          category: 'html-tag',     difficulty: 'easy',   description: 'Div' },
];

// ---- pickSnippet ----
suite('pickSnippet()');
{
  const s = pickSnippet(library);
  assert('returns an object with id',    typeof s.id === 'string');
  assert('returns an object with syntax', typeof s.syntax === 'string');

  const counts = {};
  for (let i = 0; i < 100; i++) {
    const pick = pickSnippet(library, 'css-001');
    counts[pick.id] = (counts[pick.id] || 0) + 1;
  }
  assert('avoids lastId when pool > 1', !counts['css-001']);

  const single = [library[0]];
  assert('returns only element for size-1 pool', pickSnippet(single, 'css-001').id === 'css-001');

  let threw = false;
  try { pickSnippet([]); } catch (_) { threw = true; }
  assert('throws on empty library', threw);
}

// ---- pickSnippetForPhase ----
suite('pickSnippetForPhase()');
{
  // Phase 1 → easy only
  const phase1Picks = new Set();
  for (let i = 0; i < 50; i++) phase1Picks.add(pickSnippetForPhase(library, 1).difficulty);
  assert('phase 1 returns only easy snippets',           [...phase1Picks].every(d => d === 'easy'));

  // Phase 2 → easy + medium
  const phase2Diffs = new Set();
  for (let i = 0; i < 100; i++) phase2Diffs.add(pickSnippetForPhase(library, 2).difficulty);
  assert('phase 2 never returns hard snippets',          !phase2Diffs.has('hard'));
  assert('phase 2 can return easy',                      phase2Diffs.has('easy'));

  // Phase 3 → all
  const phase3Diffs = new Set();
  for (let i = 0; i < 200; i++) phase3Diffs.add(pickSnippetForPhase(library, 3).difficulty);
  assert('phase 3 can return hard snippets',             phase3Diffs.has('hard'));

  // Unknown phase falls back to phase-3 behaviour (all)
  const unknownPicks = new Set();
  for (let i = 0; i < 100; i++) unknownPicks.add(pickSnippetForPhase(library, 99).difficulty);
  assert('unknown phase falls back gracefully (no throw)', unknownPicks.size > 0);
}

// ---- pickSnippetForStage ----
suite('pickSnippetForStage()');
{
  // weights = easy only
  const easyOnly = new Set();
  for (let i = 0; i < 50; i++) easyOnly.add(pickSnippetForStage(library, { easy: 10, medium: 0, hard: 0 }).difficulty);
  assert('easy:10 weights returns only easy', [...easyOnly].every(d => d === 'easy'));

  // weights = medium only
  const medOnly = new Set();
  for (let i = 0; i < 50; i++) medOnly.add(pickSnippetForStage(library, { easy: 0, medium: 10, hard: 0 }).difficulty);
  assert('medium:10 weights returns only medium', [...medOnly].every(d => d === 'medium'));

  // mixed weights — hard should appear
  const mixedDiffs = new Set();
  for (let i = 0; i < 200; i++) mixedDiffs.add(pickSnippetForStage(library, { easy: 3, medium: 3, hard: 7 }).difficulty);
  assert('hard:7 weight can return hard snippets', mixedDiffs.has('hard'));
  assert('easy:3 weight can return easy snippets', mixedDiffs.has('easy'));

  // all-zero weights falls back to full library
  const fallback = pickSnippetForStage(library, { easy: 0, medium: 0, hard: 0 });
  assert('all-zero weights falls back (no throw)', typeof fallback.id === 'string');
}

// ---- filterByCategory ----
suite('filterByCategory()');
{
  const cssProps = filterByCategory(library, 'css-property');
  assert('returns 4 css-property items',        cssProps.length === 4);
  assert('all items have correct category',     cssProps.every(s => s.category === 'css-property'));
  assert('returns [] for unknown category',     filterByCategory(library, 'nonexistent').length === 0);
}

// ---- filterByDifficulty ----
suite('filterByDifficulty()');
{
  const easy = filterByDifficulty(library, 'easy');
  assert('returns 4 easy items',               easy.length === 4);
  assert('all items have difficulty easy',     easy.every(s => s.difficulty === 'easy'));
  assert('returns 2 medium items',             filterByDifficulty(library, 'medium').length === 2);
  assert('returns 1 hard item',                filterByDifficulty(library, 'hard').length === 1);
}

console.log(`\n${'─'.repeat(40)}`);
console.log(`${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
