/**
 * @fileoverview Unit tests for stageProgress.js — plain JS assertions, no framework.
 * Run with: node --experimental-vm-modules tests/stageProgress.test.js
 *
 * Note: runs in Node, which has no real localStorage.
 * We shim it with a Map-backed implementation before importing the module.
 */

// ── localStorage shim ──────────────────────────────────────────
const store = new Map();
globalThis.localStorage = {
  getItem:    (k)    => store.has(k) ? store.get(k) : null,
  setItem:    (k, v) => store.set(k, String(v)),
  removeItem: (k)    => store.delete(k),
};

import { getCompleted, markCompleted, clearProgress } from '../js/stageProgress.js';

let passed = 0;
let failed = 0;

function assert(desc, condition) {
  if (condition) { console.log(`  ✓ ${desc}`); passed++; }
  else           { console.error(`  ✗ ${desc}`); failed++; }
}

function suite(label) {
  store.clear(); // fresh localStorage for each suite
  console.log(`\n${label}`);
}

// ---- initial state ----
suite('getCompleted() — empty');
{
  assert('returns [] when nothing stored', JSON.stringify(getCompleted()) === '[]');
}

// ---- markCompleted ----
suite('markCompleted()');
{
  markCompleted(0);
  assert('stage 0 appears after marking', getCompleted().includes(0));

  markCompleted(2);
  markCompleted(5);
  const c = getCompleted();
  assert('multiple stages tracked',       c.includes(2) && c.includes(5));
  assert('unrelated stage absent',        !c.includes(9));

  // idempotent
  markCompleted(0);
  assert('duplicate mark does not double-add', getCompleted().filter(n => n === 0).length === 1);
}

// ---- clearProgress ----
suite('clearProgress()');
{
  markCompleted(0);
  markCompleted(1);
  clearProgress();
  assert('cleared — getCompleted returns []', JSON.stringify(getCompleted()) === '[]');
}

console.log(`\n${'─'.repeat(40)}`);
console.log(`${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
