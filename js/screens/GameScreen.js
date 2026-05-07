/**
 * @fileoverview Game screen module — arena, HUD, input, and snippet display.
 */

import { loadCSS }              from '../loadCSS.js';
import { AnimationController }  from '../animations.js';
import { renderHearts, renderMonsterHP } from '../ui.js';

const PHASE_MESSAGES = {
  2: '⚠ The demon stirs…',
  3: '☠ Final incantation required!',
};

export class GameScreen {
  /**
   * @param {Object} [opts]
   * @param {Object} [opts.stageDef]  - Stage definition from stages.json.
   * @param {Object} [opts.monster]   - Monster definition from monsters.json.
   */
  constructor({ stageDef = null, monster = null } = {}) {
    this._stageDef = stageDef;
    this._monster  = monster;
    this._root     = null;
    /** @type {AnimationController} */
    this.anim      = null;
    // Cached element refs (set after mount)
    this._inputEl     = null;
    this._snippetEl   = null;
    this._descEl      = null;
    this._heartsEl    = null;
    this._hpFill      = null;
    this._hpText      = null;
    this._pipsEl      = null;
    this._hudEl       = null;
  }

  /** @param {HTMLElement} container */
  async mount(container) {
    await loadCSS('/css/screens/game-screen.css');
    await loadCSS('/css/monsters.css');
    this._root = container;
    container.innerHTML = this._template();
    this._cacheRefs();
    this._buildStalactites();

    // Apply environment tint from stage definition
    const arenaEl = this._root.querySelector('#arena');
    if (arenaEl && this._stageDef?.environment) {
      arenaEl.dataset.env = this._stageDef.environment;
    }

    this.anim = new AnimationController(container);
  }

  unmount() { this._root = null; }

  async enter() {
    const screen = this._root?.querySelector('#game-screen');
    if (screen) screen.classList.add('screen-enter');
    await _delay(350);
  }

  async exit() {
    const screen = this._root?.querySelector('#game-screen');
    if (!screen) return;
    screen.classList.remove('screen-enter');
    screen.classList.add('screen-exit');
    await _delay(250);
  }

  // ── Render methods ───────────────────────────────────────────────────────

  /** @param {number} count */
  renderHearts(count) { renderHearts(this._heartsEl, count); }

  /**
   * @param {number} hp
   * @param {number} maxHP
   */
  renderMonsterHP(hp, maxHP) { renderMonsterHP(this._hpFill, this._hpText, hp, maxHP); }

  /**
   * @param {Object} snippet
   */
  renderSnippet(snippet) {
    if (this._snippetEl) {
      this._snippetEl.textContent        = snippet.syntax;
      this._snippetEl.dataset.category   = snippet.category;
      this._snippetEl.dataset.difficulty = snippet.difficulty;
    }
    if (this._descEl)  this._descEl.textContent  = snippet.description;
    if (this._inputEl) this._inputEl.placeholder  = snippet.syntax;
  }

  /**
   * @param {number} count - Errors so far on this snippet.
   * @param {number} max   - Max errors before monster attacks.
   */
  renderErrors(count, max) {
    if (!this._pipsEl) return;
    this._pipsEl.innerHTML = '';
    for (let i = 0; i < max; i++) {
      const pip = document.createElement('span');
      pip.className = 'error-pip' + (i < count ? ' error-pip--filled' : '');
      this._pipsEl.appendChild(pip);
    }
  }

  clearInput()  { if (this._inputEl) this._inputEl.value = ''; }
  focusInput()  { if (this._inputEl) this._inputEl.focus(); }

  flashInputError() {
    if (!this._inputEl) return;
    this._inputEl.classList.add('input--error');
    setTimeout(() => this._inputEl.classList.remove('input--error'), 400);
  }

  flashPlayerDamage() {
    if (!this._hudEl) return;
    this._hudEl.classList.add('hud--damage');
    this._hudEl.addEventListener('animationend', () =>
      this._hudEl.classList.remove('hud--damage'), { once: true });
  }

  /**
   * Briefly shows a phase-transition banner inside the arena.
   * @param {2|3} phase
   */
  showPhaseTransition(phase) {
    const overlay = this._root?.querySelector('.phase-overlay');
    const textEl  = this._root?.querySelector('.phase-text');
    if (!overlay || !textEl) return;

    const monsterName = this._monster?.name ?? 'CSS Demon';
    const messages = {
      2: `⚠ ${monsterName} stirs…`,
      3: `☠ Final incantation required!`,
    };

    textEl.textContent = messages[phase] ?? '';
    overlay.className  = `phase-overlay phase-overlay--phase-${phase}`;
    overlay.classList.add('phase-overlay--active');

    setTimeout(() => {
      overlay.classList.remove('phase-overlay--active');
    }, 2400);
  }

  // ── Event bindings ───────────────────────────────────────────────────────

  /** @param {Function} handler - Called with trimmed value on Enter. */
  bindInput(handler) {
    if (!this._inputEl) return;
    this._inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        handler(this._inputEl.value.trim());
        this.clearInput();
      }
    });
  }

  /** @param {Function} handler - Called with raw value on every keystroke. */
  bindInputLive(handler) {
    if (!this._inputEl) return;
    this._inputEl.addEventListener('input', (e) => handler(e.target.value));
  }


  // ── Private ─────────────────────────────────────────────────────────────

  _cacheRefs() {
    const q = (sel) => this._root.querySelector(sel);
    this._inputEl   = q('#spell-input');
    this._snippetEl = q('#snippet-display');
    this._descEl    = q('#snippet-description');
    this._heartsEl  = q('#hearts');
    this._hpFill    = q('#hp-bar-fill');
    this._hpText    = q('#hp-text');
    this._pipsEl    = q('#error-pips');
    this._hudEl     = q('#player-hud');
  }

  /** Generates CSS triangle stalactites from the dungeon ceiling. */
  _buildStalactites() {
    const row = this._root?.querySelector('.stalactite-row');
    if (!row) return;
    const arenaWidth = 720;
    const SIZES = [
      { w: 14, h: 22 }, { w: 10, h: 16 }, { w: 18, h: 28 },
      { w: 8,  h: 12 }, { w: 12, h: 20 }, { w: 16, h: 24 },
    ];
    let x = 15;
    while (x < arenaWidth - 20) {
      const size = SIZES[Math.floor(Math.random() * SIZES.length)];
      const gap  = 22 + Math.floor(Math.random() * 30);
      const s    = document.createElement('div');
      s.className = 'stalactite';
      s.style.cssText = `left:${x}px;border-width:${size.h}px ${size.w / 2}px 0;`;
      row.appendChild(s);
      x += size.w + gap;
    }
  }

  /**
   * Renders monster HTML — image if imageSrc is set, CSS art otherwise.
   * @param {Object|null} monster
   * @returns {string}
   */
  _monsterHTML(monster) {
    if (!monster) {
      // Default CSS demon for backwards-compat / no data
      return `
        <div id="monster" class="monster-demon">
          <div class="monster-body">
            <div class="monster-eye monster-eye--left"></div>
            <div class="monster-eye monster-eye--right"></div>
            <div class="monster-mouth"></div>
            <div class="monster-tooth monster-tooth--left"></div>
            <div class="monster-tooth monster-tooth--right"></div>
          </div>
          <div class="monster-shadow"></div>
        </div>`;
    }

    if (monster.imageSrc) {
      return `
        <div id="monster" class="monster-img-wrap">
          <img
            src="${monster.imageSrc}"
            alt="${monster.name}"
            class="monster-img"
            draggable="false"
          >
        </div>`;
    }

    return `
      <div id="monster" class="${monster.cssArtClass}">
        <div class="monster-body">
          <div class="monster-eye monster-eye--left"></div>
          <div class="monster-eye monster-eye--right"></div>
          <div class="monster-mouth"></div>
          <div class="monster-tooth monster-tooth--left"></div>
          <div class="monster-tooth monster-tooth--right"></div>
        </div>
        <div class="monster-shadow"></div>
      </div>`;
  }

  _template() {
    const stageNum   = this._stageDef?.id ?? 1;
    const totalStages = 10;
    const monsterName = this._monster?.name ?? 'CSS Demon';

    return `
      <div id="game-screen">
        <div id="monster-hud">
          <span class="stage-badge">Stage <span id="stage-num">${stageNum}</span>/${totalStages}</span>
          <span class="monster-name" id="monster-name-display">${monsterName}</span>
          <div id="hp-bar"><div id="hp-bar-fill"></div></div>
          <span id="hp-text">99 / 99</span>
        </div>

        <div id="arena">
          <div class="dungeon-ceiling" aria-hidden="true">
            <div class="stalactite-row"></div>
          </div>
          <div class="torch torch--left"  aria-hidden="true"></div>
          <div class="torch torch--right" aria-hidden="true"></div>
          <div class="dungeon-floor"  aria-hidden="true"></div>
          <div class="floor-mist"     aria-hidden="true"></div>

          <div id="spell" class="spell"></div>
          ${this._monsterHTML(this._monster)}
          <div class="phase-overlay" aria-live="polite">
            <span class="phase-text"></span>
          </div>
        </div>

        <div id="player-hud">
          <div id="snippet-area">
            <p id="snippet-description">Loading…</p>
            <code id="snippet-display">???</code>
          </div>
          <div id="input-area">
            <input
              type="text"
              id="spell-input"
              placeholder=""
              autocomplete="off"
              autocorrect="off"
              autocapitalize="off"
              spellcheck="false"
            >
          </div>
          <div id="hearts-row">
            <div id="hearts"></div>
            <div id="error-pips" aria-label="Error count"></div>
          </div>
        </div>
      </div>
    `;
  }
}

/** @param {number} ms @returns {Promise<void>} */
function _delay(ms) { return new Promise((r) => setTimeout(r, ms)); }
