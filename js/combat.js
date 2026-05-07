/**
 * @fileoverview HP tracking, error counting, and round logic for Web Dev Dungeon.
 */

/** Damage dealt to the monster per correct snippet. */
const MONSTER_DAMAGE = 33;

/** HP the player loses per monster attack. */
const PLAYER_DAMAGE = 1;

/**
 * Manages all combat state: player hearts, monster HP, and per-snippet errors.
 */
export class Combat {
  constructor() {
    /** @type {number} */
    this.playerHearts = 3;

    /** @type {number} */
    this.monsterMaxHP = 99;

    /** @type {number} */
    this.monsterHP = this.monsterMaxHP;

    /** @type {number} Wrong submissions on the current snippet (resets each snippet). */
    this.snippetErrors = 0;

    /** @type {number} Wrong submissions allowed per snippet before monster attacks. */
    this.errorsAllowed = 3;
  }

  /**
   * Resets all state for a new stage.
   * @param {number} [monsterHP=99]
   * @param {number} [errorsAllowed=3]
   */
  reset(monsterHP = 99, errorsAllowed = 3) {
    this.playerHearts  = 3;
    this.monsterHP     = monsterHP;
    this.monsterMaxHP  = monsterHP;
    this.snippetErrors = 0;
    /** @type {number} Wrong submissions allowed before monster attacks. */
    this.errorsAllowed = errorsAllowed;
  }

  /** Resets per-snippet error counter when a new snippet begins. */
  resetSnippetErrors() {
    this.snippetErrors = 0;
  }

  /**
   * Records one wrong submission for the current snippet.
   * @returns {number} Updated snippetErrors count.
   */
  recordError() {
    this.snippetErrors++;
    return this.snippetErrors;
  }

  /**
   * Reduces monster HP by the fixed damage amount, clamped to 0.
   * @returns {number} New monster HP.
   */
  damageMonster() {
    this.monsterHP = Math.max(0, this.monsterHP - MONSTER_DAMAGE);
    return this.monsterHP;
  }

  /**
   * Reduces player hearts by one, clamped to 0.
   * @returns {number} New player hearts count.
   */
  damagePlayer() {
    this.playerHearts = Math.max(0, this.playerHearts - PLAYER_DAMAGE);
    return this.playerHearts;
  }

  /**
   * Returns true if the monster has been defeated.
   * @returns {boolean}
   */
  isMonsterDead() {
    return this.monsterHP <= 0;
  }

  /**
   * Returns true if the player has no hearts remaining.
   * @returns {boolean}
   */
  isPlayerDead() {
    return this.playerHearts <= 0;
  }

  /**
   * Returns the current fight phase (1, 2, or 3) based on remaining HP percentage.
   * Phase 1: HP > 66% — easy snippets only.
   * Phase 2: HP 34–66% — easy + medium.
   * Phase 3: HP ≤ 33% — all difficulties.
   * @param {number} hp
   * @param {number} maxHP
   * @returns {1|2|3}
   */
  getPhase(hp, maxHP) {
    const pct = hp / maxHP;
    if (pct > 0.66) return 1;
    if (pct > 0.33) return 2;
    return 3;
  }
}
