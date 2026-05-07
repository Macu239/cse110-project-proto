/**
 * @fileoverview Defeat screen — screen shake, fatal snippet callout, delayed retry.
 */

import { loadCSS } from '../loadCSS.js';

export class DefeatScreen {
  /**
   * @param {Object} data
   * @param {number}      data.accuracy
   * @param {number}      data.snippetsCompleted
   * @param {number}      data.timeSeconds
   * @param {Object|null} data.fatalSnippet - The snippet that caused the final monster attack.
   * @param {Function}    data.onRestart
   */
  constructor({
    accuracy = 0,
    snippetsCompleted = 0,
    timeSeconds = 0,
    fatalSnippet = null,
    onRestart = () => {},
  } = {}) {
    this._stats        = { accuracy, snippetsCompleted, timeSeconds };
    this._fatalSnippet = fatalSnippet;
    this._onRestart    = onRestart;
    this._root         = null;
  }

  /** @param {HTMLElement} container */
  async mount(container) {
    await loadCSS('/css/screens/defeat.css');
    this._root = container;
    container.innerHTML = this._template();
    this._fillStats();
    this._bindRetry();
  }

  unmount() { this._root = null; }

  async enter() {
    const screen = this._root?.querySelector('#defeat-screen');
    if (!screen) return;
    screen.classList.add('screen-enter');
    // Shake on entry
    screen.classList.add('shake');
    screen.addEventListener('animationend', () => screen.classList.remove('shake'), { once: true });
    await _delay(350);
  }

  async exit() {
    const screen = this._root?.querySelector('#defeat-screen');
    if (!screen) return;
    screen.classList.remove('screen-enter');
    screen.classList.add('screen-exit');
    await _delay(250);
  }

  // ── private ─────────────────────────────────────────────────────────────

  _template() {
    const fatal = this._fatalSnippet
      ? `<div class="fatal-callout">
           <p class="fatal-label">You fell on:</p>
           <code class="fatal-syntax"></code>
           <p class="fatal-desc"></p>
         </div>`
      : '';

    return `
      <div id="defeat-screen">
        <h1>Defeated!</h1>
        <p class="end-flavour">The dungeon claims another developer…</p>

        ${fatal}

        <div class="stats">
          <div class="stat-block">
            <span class="stat-label">Accuracy</span>
            <span class="stat-value" id="stat-accuracy">0%</span>
          </div>
          <div class="stat-block">
            <span class="stat-label">Spells Cast</span>
            <span class="stat-value" id="stat-snippets">0</span>
          </div>
          <div class="stat-block">
            <span class="stat-label">Time</span>
            <span class="stat-value" id="stat-time">0s</span>
          </div>
        </div>

        <button class="btn-retry" disabled>Try Again</button>
      </div>
    `;
  }

  _fillStats() {
    const q = (sel) => this._root?.querySelector(sel);
    const set = (sel, val) => { const el = q(sel); if (el) el.textContent = val; };

    set('#stat-accuracy',  `${this._stats.accuracy}%`);
    set('#stat-snippets',  this._stats.snippetsCompleted);
    set('#stat-time',      `${this._stats.timeSeconds}s`);

    if (this._fatalSnippet) {
      // Use textContent to safely set code — never innerHTML for user data
      const syntaxEl = q('.fatal-syntax');
      const descEl   = q('.fatal-desc');
      if (syntaxEl) syntaxEl.textContent = this._fatalSnippet.syntax;
      if (descEl)   descEl.textContent   = this._fatalSnippet.description;
    }
  }

  _bindRetry() {
    const btn = this._root?.querySelector('.btn-retry');
    if (!btn) return;
    // Brief delay prevents accidental double-click through the death moment
    setTimeout(() => { btn.disabled = false; }, 800);
    btn.addEventListener('click', () => this._onRestart(), { once: true });
  }
}

/** @param {number} ms @returns {Promise<void>} */
function _delay(ms) { return new Promise((r) => setTimeout(r, ms)); }
