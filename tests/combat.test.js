/**
 * @fileoverview Unit tests for Combat class — plain JS assertions, no framework.
 * Run with: node --experimental-vm-modules tests/combat.test.js
 */

import { Combat } from '../js/combat.js';

let passed = 0;
let failed = 0;

function assert(desc, condition) {
  if (condition) { console.log(`  ✓ ${desc}`); passed++; }
  else           { console.error(`  ✗ ${desc}`); failed++; }
}

function suite(label) { console.log(`\n${label}`); }

// ---- reset ----
suite('reset()');
{
  const c = new Combat();
  c.recordError(); c.damageMonster(); c.damagePlayer();
  c.reset();
  assert('restores playerHearts to 3',  c.playerHearts === 3);
  assert('restores monsterHP to max',   c.monsterHP === c.monsterMaxHP);
  assert('clears snippetErrors',        c.snippetErrors === 0);
  assert('default errorsAllowed is 3',  c.errorsAllowed === 3);
}

suite('reset(hp, errorsAllowed)');
{
  const c = new Combat();
  c.reset(132, 2);
  assert('sets monsterHP to 132',       c.monsterHP === 132);
  assert('sets monsterMaxHP to 132',    c.monsterMaxHP === 132);
  assert('sets errorsAllowed to 2',     c.errorsAllowed === 2);
  assert('restores playerHearts to 3',  c.playerHearts === 3);
  assert('clears snippetErrors',        c.snippetErrors === 0);

  c.reset(231, 2);
  assert('re-reset sets HP to 231',     c.monsterHP === 231);
  assert('reset preserves errorsAllowed', c.errorsAllowed === 2);
}

// ---- recordError ----
suite('recordError()');
{
  const c = new Combat();
  assert('increments to 1', c.recordError() === 1);
  assert('increments to 2', c.recordError() === 2);
  assert('increments to 3', c.recordError() === 3);
  assert('snippetErrors reflects count', c.snippetErrors === 3);
}

// ---- resetSnippetErrors ----
suite('resetSnippetErrors()');
{
  const c = new Combat();
  c.recordError(); c.recordError();
  c.resetSnippetErrors();
  assert('resets to 0', c.snippetErrors === 0);
}

// ---- damageMonster ----
suite('damageMonster()');
{
  const c = new Combat();
  assert('first hit → 66',       c.damageMonster() === 66);
  assert('second hit → 33',      c.damageMonster() === 33);
  assert('third hit → 0',        c.damageMonster() === 0);
  assert('clamps at 0',          c.damageMonster() === 0);
  assert('isMonsterDead() true', c.isMonsterDead());
}

// ---- damagePlayer ----
suite('damagePlayer()');
{
  const c = new Combat();
  assert('first damage → 2',     c.damagePlayer() === 2);
  assert('second damage → 1',    c.damagePlayer() === 1);
  assert('third damage → 0',     c.damagePlayer() === 0);
  assert('clamps at 0',          c.damagePlayer() === 0);
  assert('isPlayerDead() true',  c.isPlayerDead());
}

// ---- initial state ----
suite('initial state');
{
  const c = new Combat();
  assert('isMonsterDead() false at start', !c.isMonsterDead());
  assert('isPlayerDead() false at start',  !c.isPlayerDead());
  assert('monsterHP equals monsterMaxHP',  c.monsterHP === c.monsterMaxHP);
  assert('playerHearts starts at 3',       c.playerHearts === 3);
  assert('snippetErrors starts at 0',      c.snippetErrors === 0);
}

// ---- getPhase ----
suite('getPhase()');
{
  const c = new Combat();
  assert('100% HP → phase 1',  c.getPhase(99, 99)  === 1);
  assert('67% HP → phase 1',   c.getPhase(67, 99)  === 1);
  assert('66% HP → phase 2',   c.getPhase(66, 99)  === 2);
  assert('50% HP → phase 2',   c.getPhase(50, 99)  === 2);
  assert('34% HP → phase 2',   c.getPhase(34, 99)  === 2);
  assert('33% HP → phase 3',   c.getPhase(33, 99)  === 3);
  assert('1% HP → phase 3',    c.getPhase(1, 99)   === 3);
  assert('0% HP → phase 3',    c.getPhase(0, 99)   === 3);
}

console.log(`\n${'─'.repeat(40)}`);
console.log(`${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
