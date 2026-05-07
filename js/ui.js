/**
 * @fileoverview Shared DOM utility functions.
 * Screen-specific rendering has moved to js/screens/.
 */

/**
 * Renders heart icons into a container element.
 * @param {HTMLElement} el - The hearts container.
 * @param {number} count - Hearts remaining (0–3).
 */
export function renderHearts(el, count) {
  if (!el) return;
  el.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const heart = document.createElement('span');
    heart.className = 'heart' + (i < count ? ' heart--full' : ' heart--empty');
    heart.setAttribute('aria-label', i < count ? 'full heart' : 'empty heart');
    heart.textContent = i < count ? '♥' : '♡';
    el.appendChild(heart);
  }
}

/**
 * Updates an HP bar fill and text label.
 * @param {HTMLElement|null} fill - The HP bar fill div.
 * @param {HTMLElement|null} text - The HP text element.
 * @param {number} hp - Current HP.
 * @param {number} maxHP - Maximum HP.
 */
export function renderMonsterHP(fill, text, hp, maxHP) {
  if (fill) fill.style.width = `${Math.max(0, (hp / maxHP) * 100)}%`;
  if (text) text.textContent = `${Math.max(0, hp)} / ${maxHP}`;
}
