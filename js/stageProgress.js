/**
 * @fileoverview localStorage wrapper for tracking completed dungeon stages.
 */

const KEY = 'wdd-completed';

/**
 * Returns an array of completed stage indices (0-based).
 * @returns {number[]}
 */
export function getCompleted() {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch (_) {
    return [];
  }
}

/**
 * Marks a stage index as completed (idempotent).
 * @param {number} index - 0-based stage index.
 */
export function markCompleted(index) {
  const completed = getCompleted();
  if (!completed.includes(index)) {
    completed.push(index);
    localStorage.setItem(KEY, JSON.stringify(completed));
  }
}

/**
 * Clears all stage progress from localStorage.
 */
export function clearProgress() {
  localStorage.removeItem(KEY);
}
