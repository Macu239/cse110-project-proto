/**
 * @fileoverview Core game state machine for Web Dev Dungeon.
 */

import { loadSnippets, pickSnippetForStage } from './snippets.js';
import { Combat } from './combat.js';
import { extractColor } from './colorExtractor.js';
import { ScreenRouter } from './ScreenRouter.js';
import { markCompleted } from './stageProgress.js';

/** @enum {string} */
export const GameState = {
  IDLE:           'idle',
  PLAYING:        'playing',
  MONSTER_ATTACK: 'monster_attack',
  VICTORY:        'victory',
  DEFEAT:         'defeat',
};

/**
 * Central game controller — owns state, wires screen modules and combat together.
 */
export class Game {
  constructor() {
    /** @type {GameState} */
    this.state = GameState.IDLE;
    /** @type {Array<Object>} */
    this.snippets = [];
    /** @type {Array<Object>} Stage definitions from stages.json. */
    this.stages = [];
    /** @type {Array<Object>} Monster definitions from monsters.json. */
    this.monsters = [];
    /** @type {number} 0-based index into this.stages. */
    this.currentStageIndex = 0;
    /** @type {Object|null} */
    this.currentSnippet = null;
    /** @type {Combat} */
    this.combat = new Combat();
    /** @type {ScreenRouter|null} */
    this.router = null;
    /** @type {import('./screens/GameScreen.js').GameScreen|null} */
    this.gameScreen = null;
    /** @type {import('./animations.js').AnimationController|null} */
    this.anim = null;
    /** @type {number} */
    this.startTime = 0;
    /** @type {number} Total snippets completed this run. */
    this.snippetsCompleted = 0;
    /** @type {number} Total wrong submissions this run. */
    this.totalErrors = 0;
    /** @type {1|2|3} Last fight phase seen — used to detect phase transitions. */
    this.lastPhase = 1;
  }

  /**
   * Loads data, creates the router, and shows the entrance screen.
   * @returns {Promise<void>}
   */
  async init() {
    [this.snippets, this.stages, this.monsters] = await Promise.all([
      _loadJSON('/data/snippets.json'),
      _loadJSON('/data/stages.json'),
      _loadJSON('/data/monsters.json'),
    ]);
    this.router = new ScreenRouter(document.getElementById('app'));
    await this.router.go('entrance', { onStart: () => this.startStage(0) });
  }

  /**
   * Starts a specific stage by 0-based index.
   * Resets per-stage stats, mounts the game screen, begins combat.
   * @param {number} index
   * @returns {Promise<void>}
   */
  async startStage(index) {
    this.currentStageIndex = index;
    const stageDef = this.stages[index];
    const monster  = this.monsters.find((m) => m.id === stageDef.monsterId) ?? null;

    this.state             = GameState.PLAYING;
    this.snippetsCompleted = 0;
    this.totalErrors       = 0;
    this.lastPhase         = 1;
    this.startTime         = Date.now();
    this.combat.reset(stageDef.monsterHP, stageDef.errorsAllowed);

    this.gameScreen = await this.router.go('game', { stageDef, monster });
    this.anim       = this.gameScreen.anim;

    if (monster?.hitColor) this.anim.setMonsterHitColor(monster.hitColor);

    this.gameScreen.bindInput((v)     => this.handleSubmit(v));
    this.gameScreen.bindInputLive((v) => this.handleInputLive(v));

    this.gameScreen.renderHearts(this.combat.playerHearts);
    this.gameScreen.renderMonsterHP(this.combat.monsterHP, this.combat.monsterMaxHP);

    this.nextSnippet();
  }

  /**
   * Selects the next snippet (gated by stage weights) and prepares the arena.
   * Ends the stage if the monster is already dead.
   */
  nextSnippet() {
    if (this.combat.monsterHP <= 0) {
      this.endStage(true);
      return;
    }

    const stageDef = this.stages[this.currentStageIndex];
    const phase    = this.combat.getPhase(this.combat.monsterHP, this.combat.monsterMaxHP);

    if (phase > this.lastPhase) {
      this.gameScreen.showPhaseTransition(phase);
      this.lastPhase = phase;
    }

    this.currentSnippet = pickSnippetForStage(
      this.snippets,
      stageDef.snippetWeights,
      this.currentSnippet?.id ?? null,
    );

    this.combat.resetSnippetErrors();
    this.gameScreen.renderErrors(0, this.combat.errorsAllowed);
    this.gameScreen.renderSnippet(this.currentSnippet);
    this.gameScreen.clearInput();
    this.gameScreen.focusInput();

    const spellColor =
      this.currentSnippet.spellColor ??
      extractColor(this.currentSnippet.syntax) ??
      null;
    this.anim.resetSpell();
    this.anim.setSpellColor(spellColor);
  }

  /**
   * Handles a player submission from the input field.
   * @param {string} value - Trimmed input text.
   */
  handleSubmit(value) {
    if (this.state !== GameState.PLAYING) return;
    if (value === this.currentSnippet.syntax) {
      this.onCorrect();
    } else {
      this.onWrong();
    }
  }

  /**
   * Updates live spell animation progress on every keystroke.
   * @param {string} value - Current raw input value.
   */
  handleInputLive(value) {
    if (this.state !== GameState.PLAYING || !this.currentSnippet) return;
    const target   = this.currentSnippet.syntax;
    const progress = target.length > 0 ? Math.min(value.length / target.length, 1) : 0;
    this.anim.updateSpellProgress(value, progress);
  }

  /** Called on a correct submission — plays spell animation then advances. */
  onCorrect() {
    this.snippetsCompleted++;
    this.anim.playSpellHit(() => {
      this.combat.damageMonster();
      this.gameScreen.renderMonsterHP(this.combat.monsterHP, this.combat.monsterMaxHP);
      if (this.combat.monsterHP <= 0) {
        this.endStage(true);
      } else {
        this.nextSnippet();
      }
    });
  }

  /** Called on a wrong submission — records error and may trigger monster attack. */
  onWrong() {
    this.combat.recordError();
    this.totalErrors++;
    this.gameScreen.flashInputError();
    this.gameScreen.renderErrors(this.combat.snippetErrors, this.combat.errorsAllowed);
    if (this.combat.snippetErrors >= this.combat.errorsAllowed) {
      this.triggerMonsterAttack();
    }
  }

  /** Plays monster attack animation and applies player damage. */
  triggerMonsterAttack() {
    this.state = GameState.MONSTER_ATTACK;
    this.anim.playMonsterAttack(() => {
      this.combat.damagePlayer();
      this.gameScreen.renderHearts(this.combat.playerHearts);
      this.gameScreen.flashPlayerDamage();
      if (this.combat.playerHearts <= 0) {
        this.endStage(false);
      } else {
        this.state = GameState.PLAYING;
        this.nextSnippet();
      }
    });
  }

  /**
   * Called when a stage ends — won or lost.
   * Victory on last stage triggers the full run-complete victory screen.
   * Victory on intermediate stages shows stage-transition then next stage.
   * Defeat retries the same stage.
   * @param {boolean} won
   */
  endStage(won) {
    const elapsed       = Math.floor((Date.now() - this.startTime) / 1000);
    const totalAttempts = this.snippetsCompleted + this.totalErrors;
    const accuracy      = totalAttempts > 0
      ? Math.round((this.snippetsCompleted / totalAttempts) * 100)
      : 100;

    if (!won) {
      this.state = GameState.DEFEAT;
      this.router.go('defeat', {
        accuracy,
        snippetsCompleted: this.snippetsCompleted,
        timeSeconds:       elapsed,
        fatalSnippet:      this.currentSnippet,
        onRestart: () => this.startStage(this.currentStageIndex),
      });
      return;
    }

    markCompleted(this.currentStageIndex);
    const isLastStage = this.currentStageIndex >= this.stages.length - 1;

    if (!isLastStage) {
      // Auto-advance — no intermediate screen
      this.startStage(this.currentStageIndex + 1);
      return;
    }

    // Final stage win — full victory ceremony
    this.state = GameState.VICTORY;
    this.router.go('victory', {
      accuracy,
      snippetsCompleted: this.snippetsCompleted,
      timeSeconds:       elapsed,
      stageNum:          this.stages.length,
      totalStages:       this.stages.length,
      runComplete:       true,
      onRestart: () => this.router.go('entrance', { onStart: () => this.startStage(0) }),
    });
  }

}

/**
 * Fetches and parses a JSON file.
 * @param {string} url
 * @returns {Promise<any>}
 */
async function _loadJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load ${url}: ${res.status}`);
  return res.json();
}
