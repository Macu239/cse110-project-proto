/**
 * @fileoverview Victory screen — stage-clear or run-complete mode.
 * Stage-clear shows "Stage Cleared" with a "Continue" button.
 * Run-complete shows "Victory!" with a rank badge and full stat summary.
 */

import { loadCSS } from '../loadCSS.js';

/** @param {number} accuracy @returns {'S'|'A'|'B'|'C'} */
function calcRank(accuracy) {
  if (accuracy >= 95) return 'S';
  if (accuracy >= 80) return 'A';
  if (accuracy >= 65) return 'B';
  return 'C';
}

export class VictoryScreen {
  /**
   * @param {Object} data
   * @param {number}   data.accuracy
   * @param {number}   data.snippetsCompleted
   * @param {number}   data.timeSeconds
   * @param {number}   [data.stageNum]      - Current stage (1-based).
   * @param {number}   [data.totalStages]   - Total stages in the run.
   * @param {boolean}  [data.runComplete]   - True when last stage beaten.
   * @param {Function} data.onRestart       - Called on the action button click.
   */
  constructor({
    accuracy          = 0,
    snippetsCompleted = 0,
    timeSeconds       = 0,
    stageNum          = 1,
    totalStages       = 10,
    runComplete       = false,
    onRestart         = () => {},
  } = {}) {
    this._stats      = { accuracy, snippetsCompleted, timeSeconds };
    this._stageNum   = stageNum;
    this._totalStages = totalStages;
    this._runComplete = runComplete;
    this._onRestart  = onRestart;
    this._root       = null;
  }

  /** @param {HTMLElement} container */
  async mount(container) {
    await loadCSS('/css/screens/victory.css');
    this._root = container;
    const rank = calcRank(this._stats.accuracy);
    container.innerHTML = this._runComplete
      ? this._templateRunComplete(rank)
      : this._templateStageCleared();
    this._bindAction();
    if (this._runComplete) this._bindShare();
  }

  unmount() { this._root = null; }

  async enter() {
    const screen = this._root?.querySelector('#victory-screen');
    if (screen) screen.classList.add('screen-enter');
    if (this._runComplete) {
      this._countUp('#stat-accuracy',  this._stats.accuracy,          '%');
      this._countUp('#stat-snippets',  this._stats.snippetsCompleted, '');
      this._countUp('#stat-time',      this._stats.timeSeconds,       's');
      this._burstParticles();
    }
    await _delay(350);
  }

  async exit() {
    const screen = this._root?.querySelector('#victory-screen');
    if (!screen) return;
    screen.classList.remove('screen-enter');
    screen.classList.add('screen-exit');
    await _delay(250);
  }

  // ── private ─────────────────────────────────────────────────────────────

  _templateStageCleared() {
    return `
      <div id="victory-screen" class="victory--stage-clear">
        <h1>Stage Cleared</h1>
        <p class="end-flavour">Stage ${this._stageNum} / ${this._totalStages} complete</p>

        <div class="stats">
          <div class="stat-block">
            <span class="stat-label">Accuracy</span>
            <span class="stat-value">${this._stats.accuracy}%</span>
          </div>
          <div class="stat-block">
            <span class="stat-label">Spells Cast</span>
            <span class="stat-value">${this._stats.snippetsCompleted}</span>
          </div>
          <div class="stat-block">
            <span class="stat-label">Time</span>
            <span class="stat-value">${this._stats.timeSeconds}s</span>
          </div>
        </div>

        <button class="btn-restart">Continue ›</button>
      </div>
    `;
  }

  _templateRunComplete(rank) {
    return `
      <div id="victory-screen">
        <div class="particle-origin" aria-hidden="true"></div>

        <h1>Victory!</h1>
        <p class="end-flavour">The dungeon has been conquered. All 10 stages cleared.</p>

        <div style="display:flex;flex-direction:column;align-items:center;gap:0.3rem">
          <div class="rank-badge rank-badge--${rank}" aria-label="Rank ${rank}">${rank}</div>
          <span class="rank-label">Rank</span>
        </div>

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

        <div style="display:flex;gap:0.75rem;flex-wrap:wrap;justify-content:center">
          <button class="btn-restart">Play Again</button>
          <button class="btn-share">⎘ Share Score</button>
        </div>
        <p class="share-confirm" aria-live="polite"></p>
      </div>
    `;
  }

  /**
   * Animates a number element from 0 to target.
   * @param {string} sel
   * @param {number} target
   * @param {string} suffix
   */
  _countUp(sel, target, suffix) {
    const el = this._root?.querySelector(sel);
    if (!el) return;
    const duration = 800;
    const start    = performance.now();
    const tick     = (now) => {
      const t    = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(ease * target) + suffix;
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = target + suffix;
    };
    requestAnimationFrame(tick);
  }

  /** Creates 24 CSS-animated particles around the victory title. */
  _burstParticles() {
    const origin = this._root?.querySelector('.particle-origin');
    if (!origin) return;
    const COLORS = [
      'var(--golden-orange)', 'var(--dark-cyan)', 'var(--pearl-aqua)',
      'var(--burnt-caramel)', 'var(--vanilla-custard)',
    ];
    for (let i = 0; i < 24; i++) {
      const p    = document.createElement('span');
      const deg  = (i / 24) * 360;
      const dist = 60 + Math.random() * 80;
      p.className = 'particle';
      p.style.setProperty('--angle', `${deg}deg`);
      p.style.setProperty('--dist',  `${dist}px`);
      p.style.background        = COLORS[i % COLORS.length];
      p.style.animationDelay    = `${Math.random() * 0.2}s`;
      p.style.animationDuration = `${0.7 + Math.random() * 0.4}s`;
      origin.appendChild(p);
    }
  }

  _bindAction() {
    const btn = this._root?.querySelector('.btn-restart');
    if (btn) btn.addEventListener('click', () => this._onRestart(), { once: true });
  }

  _bindShare() {
    const btn     = this._root?.querySelector('.btn-share');
    const confirm = this._root?.querySelector('.share-confirm');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const { accuracy, snippetsCompleted, timeSeconds } = this._stats;
      const rank = calcRank(accuracy);
      const text = `Web Dev Dungeon — Rank ${rank} | All 10 stages cleared! | ${accuracy}% accuracy | ${snippetsCompleted} spells | ${timeSeconds}s`;
      navigator.clipboard?.writeText(text).then(() => {
        if (confirm) confirm.textContent = 'Score copied to clipboard!';
        setTimeout(() => { if (confirm) confirm.textContent = ''; }, 2500);
      });
    });
  }
}

/** @param {number} ms @returns {Promise<void>} */
function _delay(ms) { return new Promise((r) => setTimeout(r, ms)); }
