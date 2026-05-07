/**
 * @fileoverview Spell and monster attack visual effects for Web Dev Dungeon.
 */

/**
 * Controls CSS-based animation sequences for spells and monster attacks.
 */
export class AnimationController {
  /**
   * @param {Document|Element} root - Root to query elements from.
   *   Pass the game screen container so this works after dynamic mount.
   */
  constructor(root = document) {
    /** @type {HTMLElement|null} */
    this.spellEl   = root.querySelector('#spell');
    /** @type {HTMLElement|null} */
    this.monsterEl = root.querySelector('#monster');
    /** @type {HTMLElement|null} */
    this.arenaEl   = root.querySelector('#arena');
  }

  /**
   * Resets the spell projectile to its default state and clears inline styles.
   */
  resetSpell() {
    if (!this.spellEl) return;
    this.spellEl.className = 'spell';
    this.spellEl.style.cssText = '';
    this.spellEl.classList.remove('spell--active', 'spell--hit');
  }

  /**
   * Sets the spell's reactive color via the --spell-color custom property.
   * Affects glow, gradient, and orbit particles.
   * @param {string|null} color - Any valid CSS color, or null for the default teal.
   */
  setSpellColor(color) {
    if (!this.spellEl) return;
    this.spellEl.style.setProperty('--spell-color', color ?? 'var(--dark-cyan)');
  }

  /**
   * Sets the monster's hit flash color via the --hit-color custom property.
   * @param {string} color - Any valid CSS color.
   */
  setMonsterHitColor(color) {
    if (!this.monsterEl) return;
    this.monsterEl.style.setProperty('--hit-color', color);
  }

  /**
   * Applies the typed CSS snippet visually to the spell projectile as the player types.
   * @param {string} typedCss - The CSS declaration typed so far.
   * @param {number} progress - Typing progress 0–1.
   */
  updateSpellProgress(typedCss, progress) {
    if (!this.spellEl) return;
    this.spellEl.classList.add('spell--active');

    const scale = 0.3 + progress * 0.7;
    this.spellEl.style.transform = `translateY(-50%) scale(${scale})`;

    try {
      const [prop, val] = typedCss.split(':').map((s) => s.trim().replace(';', ''));
      if (prop && val) {
        const safeProps = [
          'color', 'background', 'background-color', 'border', 'border-radius',
          'box-shadow', 'opacity', 'filter', 'outline',
        ];
        if (safeProps.some((p) => prop.startsWith(p))) {
          this.spellEl.style[toCamelCase(prop)] = val;
        }
      }
    } catch (_) {
      // Silently ignore malformed CSS during typing
    }
  }

  /**
   * Plays the spell-hits-monster animation, then calls the callback.
   * @param {Function} onComplete - Called after animation finishes.
   */
  playSpellHit(onComplete) {
    if (!this.spellEl || !this.monsterEl) { onComplete(); return; }

    this.spellEl.classList.add('spell--hit');
    this.monsterEl.classList.add('monster--hit');

    const cleanup = () => {
      this.monsterEl.classList.remove('monster--hit');
      this.resetSpell();
      onComplete();
    };

    this.spellEl.addEventListener('animationend', cleanup, { once: true });
    setTimeout(cleanup, 900);
  }

  /**
   * Plays the monster charge-attack animation, then calls the callback.
   * @param {Function} onComplete - Called after animation finishes.
   */
  playMonsterAttack(onComplete) {
    if (!this.monsterEl) { onComplete(); return; }

    this.monsterEl.classList.add('monster--attack');

    const cleanup = () => {
      this.monsterEl.classList.remove('monster--attack');
      onComplete();
    };

    this.monsterEl.addEventListener('animationend', cleanup, { once: true });
    setTimeout(cleanup, 900);
  }
}

/**
 * Converts a CSS kebab-case property name to camelCase.
 * @param {string} prop - e.g. "border-radius"
 * @returns {string} e.g. "borderRadius"
 */
function toCamelCase(prop) {
  return prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}
