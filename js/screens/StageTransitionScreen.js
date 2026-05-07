/**
 * @fileoverview Stage-transition screen — shown between stages after a win.
 * Displays "Stage Cleared", next stage name, and a countdown before auto-advancing.
 */

import { loadCSS } from '../loadCSS.js';

const AUTO_ADVANCE_MS = 3000;

export class StageTransitionScreen {
  /**
   * @param {Object} data
   * @param {number}   data.nextStageIndex  - 0-based index of the upcoming stage.
   * @param {Object}   data.stageDef        - Stage definition object for the next stage.
   * @param {Function} data.onContinue      - Called to start the next stage.
   */
  constructor({ nextStageIndex = 0, stageDef = null, onContinue = () => {} } = {}) {
    this._nextStageIndex = nextStageIndex;
    this._stageDef       = stageDef;
    this._onContinue     = onContinue;
    this._root           = null;
    this._timer          = null;
    this._handlers       = [];
  }

  /** @param {HTMLElement} container */
  async mount(container) {
    await loadCSS('/css/screens/stage-transition.css');
    this._root = container;
    container.innerHTML = this._template();
    this._startCountdown();
    this._bindSkip();
  }

  unmount() {
    if (this._timer) clearInterval(this._timer);
    this._handlers.forEach(({ el, type, fn }) => el.removeEventListener(type, fn));
    this._handlers = [];
    this._root = null;
  }

  async enter() {
    const screen = this._root?.querySelector('#stage-transition-screen');
    if (screen) screen.classList.add('screen-enter');
    await _delay(350);
  }

  async exit() {
    const screen = this._root?.querySelector('#stage-transition-screen');
    if (!screen) return;
    screen.classList.remove('screen-enter');
    screen.classList.add('screen-exit');
    await _delay(250);
  }

  // ── private ─────────────────────────────────────────────────────────────

  _template() {
    const stageNum  = this._stageDef?.id ?? (this._nextStageIndex + 1);
    const stageName = this._stageDef?.name ?? 'Next Stage';
    const flavour   = this._stageDef?.flavour ?? '';

    return `
      <div id="stage-transition-screen">
        <div class="st-cleared-banner" aria-live="polite">STAGE CLEARED</div>
        <div class="st-next-label">Descending deeper…</div>
        <div class="st-stage-info">
          <span class="st-stage-num">Stage ${stageNum}</span>
          <span class="st-stage-name">${stageName}</span>
        </div>
        ${flavour ? `<p class="st-flavour">${flavour}</p>` : ''}
        <div class="st-countdown-row">
          <span class="st-countdown-label">Continuing in</span>
          <span class="st-countdown" id="st-count">3</span>
          <span class="st-countdown-label">…</span>
        </div>
        <button class="st-skip-btn" id="st-skip">Skip</button>
      </div>
    `;
  }

  _startCountdown() {
    const countEl = this._root?.querySelector('#st-count');
    let remaining = Math.ceil(AUTO_ADVANCE_MS / 1000);

    this._timer = setInterval(() => {
      remaining--;
      if (countEl) countEl.textContent = remaining;
      if (remaining <= 0) {
        clearInterval(this._timer);
        this._onContinue();
      }
    }, 1000);
  }

  _bindSkip() {
    const btn = this._root?.querySelector('#st-skip');
    if (!btn) return;
    const fn = () => {
      if (this._timer) clearInterval(this._timer);
      this._onContinue();
    };
    btn.addEventListener('click', fn, { once: true });
    this._handlers.push({ el: btn, type: 'click', fn });
  }
}

/** @param {number} ms @returns {Promise<void>} */
function _delay(ms) { return new Promise((r) => setTimeout(r, ms)); }
