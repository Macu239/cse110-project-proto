/**
 * @fileoverview Lazy CSS loader — injects a <link> once and caches it.
 */

/** @type {Set<string>} */
const loaded = new Set();

/**
 * Injects a stylesheet <link> into <head> if not already present.
 * Subsequent calls for the same href resolve immediately.
 * @param {string} href - Path relative to the document root.
 * @returns {Promise<void>} Resolves when the sheet has loaded.
 */
export function loadCSS(href) {
  if (loaded.has(href)) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const link  = document.createElement('link');
    link.rel    = 'stylesheet';
    link.href   = href;
    link.onload  = () => { loaded.add(href); resolve(); };
    link.onerror = () => reject(new Error(`Failed to load CSS: ${href}`));
    document.head.appendChild(link);
  });
}
