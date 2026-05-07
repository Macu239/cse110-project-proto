/**
 * @fileoverview Entrance / title screen module.
 */

import { loadCSS } from '../loadCSS.js';
import { getCompleted } from '../stageProgress.js';

/** Text to split into animated letter spans. */
const TITLE = 'Web Dev Dungeon';

export class EntranceScreen {
  /**
   * @param {Object} data
   * @param {Function} data.onStart - Called when the player clicks "Enter the Dungeon".
   */
  constructor({ onStart = () => {} } = {}) {
    this._onStart  = onStart;
    this._root     = null;
    this._handlers = [];
  }

  /** @param {HTMLElement} container */
  async mount(container) {
    await loadCSS('/css/screens/entrance.css');
    this._root = container;
    container.innerHTML = this._template();
    this._buildTitle();
    this._wireRules();
    this._buildProgressPips();
    this._bindStart();
  }

  unmount() {
    this._handlers.forEach(({ el, type, fn }) => el.removeEventListener(type, fn));
    this._handlers = [];
    this._root = null;
  }

  async enter() {
    const screen = this._root.querySelector('#entrance-screen');
    if (screen) screen.classList.add('screen-enter');
    await _delay(350);
  }

  async exit() {
    const screen = this._root.querySelector('#entrance-screen');
    if (!screen) return;
    screen.classList.remove('screen-enter');
    screen.classList.add('screen-exit');
    await _delay(250);
  }

  // ── private ─────────────────────────────────────────────────────────────

  _template() {
    return `
      <div id="entrance-screen">
        <h1 class="entrance-title" aria-label="${TITLE}"></h1>
        <p class="tagline">Cast spells by typing real CSS &amp; HTML syntax</p>

        <div class="rules-accordion">
          <button class="rules-toggle" aria-expanded="true" aria-controls="rules-list">
            ▾ How to Play
          </button>
          <ul class="rules" id="rules-list" role="list">
            <li>Read the description — it tells you what the syntax does</li>
            <li>Toggle <strong>Show Hint</strong> to reveal the exact syntax</li>
            <li>Type it exactly and press <kbd>Enter</kbd> to cast</li>
            <li>3 wrong submissions on a snippet = monster attacks</li>
            <li>You have 3 hearts — spells get harder as HP drops</li>
          </ul>
        </div>

        <div class="stage-progress" aria-label="Dungeon progress">
          <span class="stage-progress-label">Progress</span>
          <div class="stage-pips" id="stage-pips" aria-hidden="true"></div>
          <span class="stage-progress-count" id="stage-progress-count">0 / 10</span>
        </div>

        <button id="btn-start">Enter the Dungeon</button>

        <div class="idle-spell-orbit" aria-hidden="true">
          <div class="idle-spell"></div>
        </div>
      </div>
    `;
  }

  /** Splits title text into per-character spans with staggered animation delays. */
  _buildTitle() {
    const h1 = this._root.querySelector('.entrance-title');
    if (!h1) return;
    let charIndex = 0;
    h1.innerHTML = TITLE.split(' ').map((word) => {
      const letters = [...word].map((ch) => {
        const span = `<span class="title-char" style="animation-delay:${charIndex * 50}ms">${ch}</span>`;
        charIndex++;
        return span;
      }).join('');
      charIndex++; // account for the space between words
      return `<span class="title-word">${letters}</span>`;
    }).join(' ');
  }

  /** Wires the rules accordion toggle; collapses on repeat visits. */
  _wireRules() {
    const toggle = this._root.querySelector('.rules-toggle');
    const list   = this._root.querySelector('#rules-list');
    if (!toggle || !list) return;

    // Collapse on repeat visits
    const seen = sessionStorage.getItem('wdd-seen-rules');
    if (seen) {
      list.classList.add('rules--collapsed');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.textContent = '▸ How to Play';
    } else {
      sessionStorage.setItem('wdd-seen-rules', '1');
    }

    const fn = () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      toggle.textContent = expanded ? '▸ How to Play' : '▾ How to Play';
      list.classList.toggle('rules--collapsed', expanded);
    };
    toggle.addEventListener('click', fn);
    this._handlers.push({ el: toggle, type: 'click', fn });
  }

  /** Reads completed stages from localStorage and renders progress pips. */
  _buildProgressPips() {
    const pipsEl  = this._root?.querySelector('#stage-pips');
    const countEl = this._root?.querySelector('#stage-progress-count');
    if (!pipsEl) return;

    const TOTAL     = 10;
    const completed = getCompleted();
    const count     = completed.length;

    for (let i = 0; i < TOTAL; i++) {
      const pip = document.createElement('span');
      pip.className = 'stage-pip' + (completed.includes(i) ? ' stage-pip--done' : '');
      pip.setAttribute('aria-label', `Stage ${i + 1} ${completed.includes(i) ? 'complete' : 'incomplete'}`);
      pipsEl.appendChild(pip);
    }

    if (countEl) countEl.textContent = `${count} / ${TOTAL}`;
  }

  _bindStart() {
    const btn = this._root.querySelector('#btn-start');
    if (!btn) return;
    const fn = () => this._onStart();
    btn.addEventListener('click', fn);
    this._handlers.push({ el: btn, type: 'click', fn });
  }
}

/** @param {number} ms @returns {Promise<void>} */
function _delay(ms) { return new Promise((r) => setTimeout(r, ms)); }
