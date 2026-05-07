/**
 * @fileoverview Unit tests for colorExtractor — plain JS, no framework.
 * Run with: node --experimental-vm-modules tests/colorExtractor.test.js
 */

import { extractColor } from '../js/colorExtractor.js';

let passed = 0;
let failed = 0;

function assert(desc, condition) {
  if (condition) { console.log(`  ✓ ${desc}`); passed++; }
  else           { console.error(`  ✗ ${desc}`); failed++; }
}

function suite(label) { console.log(`\n${label}`); }

// ---- Named colors ----
suite('Named color keywords');
assert('detects "red"',     extractColor('color: red;')             === 'red');
assert('detects "cyan"',    extractColor('color: cyan;')            === 'cyan');
assert('detects "gold"',    extractColor('border: 2px solid gold;') === 'gold');
assert('detects "crimson"', extractColor('outline: 3px solid crimson;') === 'crimson');
assert('detects "lime"',    extractColor('filter: drop-shadow(0 0 8px lime);') === 'lime');
assert('detects "navy"',    extractColor('background-color: navy;') === 'navy');

// ---- Hex values ----
suite('Hex color values');
assert('detects 6-digit hex', extractColor('color: #ff6b35;')  === '#ff6b35');
assert('detects 3-digit hex', extractColor('color: #abc;')     === '#abc');
assert('case-insensitive hex',extractColor('color: #FF6B35;')  !== null);
assert('hex in gradient',     extractColor('background: linear-gradient(to right, #001219, #005f73);') !== null);

// ---- RGB / RGBA ----
suite('RGB / RGBA values');
assert('detects rgb()',  extractColor('color: rgb(0, 255, 128);')       === 'rgb(0, 255, 128)');
assert('detects rgba()', extractColor('color: rgba(255, 0, 0, 0.5);')  !== null);

// ---- HSL ----
suite('HSL values');
assert('detects hsl()',  extractColor('color: hsl(120, 100%, 50%);')    !== null);
assert('detects hsla()', extractColor('color: hsla(240, 100%, 50%, 0.8);') !== null);

// ---- No match ----
suite('No color found');
assert('returns null for display:flex', extractColor('display: flex;')                === null);
assert('returns null for transform',    extractColor('transform: translateX(-50%);')  === null);
assert('returns null for empty string', extractColor('')                               === null);
assert('returns null for opacity only', extractColor('opacity: 0.5;')                 === null);

// ---- Priority: function beats named ----
suite('Pattern priority');
const hexFirst = extractColor('box-shadow: 0 0 10px #ff0000;');
assert('hex takes priority over no-color', hexFirst === '#ff0000');

console.log(`\n${'─'.repeat(40)}`);
console.log(`${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
