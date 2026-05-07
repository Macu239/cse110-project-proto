/**
 * @fileoverview Routes between game screens — mounts, transitions, and unmounts them.
 */

import { EntranceScreen }         from './screens/EntranceScreen.js';
import { GameScreen }             from './screens/GameScreen.js';
import { VictoryScreen }          from './screens/VictoryScreen.js';
import { DefeatScreen }           from './screens/DefeatScreen.js';
import { StageTransitionScreen }  from './screens/StageTransitionScreen.js';

/**
 * Creates, transitions, and tears down screen modules.
 */
export class ScreenRouter {
  /** @param {HTMLElement} container - The #app mount element. */
  constructor(container) {
    /** @type {HTMLElement} */
    this.container = container;
    /** @type {EntranceScreen|GameScreen|VictoryScreen|DefeatScreen|StageTransitionScreen|null} */
    this.current   = null;
  }

  /**
   * Navigates to a named screen with cross-fade transition.
   * @param {'entrance'|'game'|'victory'|'defeat'|'stage-transition'} name
   * @param {Object} [data] - Payload forwarded to the screen constructor.
   * @returns {Promise<*>} Resolves with the new screen instance once mounted and entered.
   */
  async go(name, data = {}) {
    if (this.current) {
      await this.current.exit();
      this.current.unmount();
    }

    const next = ScreenRouter._create(name, data);
    await next.mount(this.container);
    await next.enter();
    this.current = next;
    return next;
  }

  /**
   * Instantiates the correct screen class for a route name.
   * @param {string} name
   * @param {Object} data
   * @returns {*}
   */
  static _create(name, data) {
    switch (name) {
      case 'entrance':          return new EntranceScreen(data);
      case 'game':              return new GameScreen(data);
      case 'victory':           return new VictoryScreen(data);
      case 'defeat':            return new DefeatScreen(data);
      case 'stage-transition':  return new StageTransitionScreen(data);
      default: throw new Error(`ScreenRouter: unknown screen "${name}"`);
    }
  }
}
