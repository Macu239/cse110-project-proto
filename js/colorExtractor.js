/**
 * @fileoverview Extracts CSS color values from snippet syntax strings.
 */

/**
 * Ordered patterns: most-specific (functions, hex) before named colors.
 * Each pattern is a single-line literal — JS regex literals cannot span lines.
 * @type {RegExp[]}
 */
const COLOR_PATTERNS = [
  /hsla?\(\s*[\d.]+\s*,\s*[\d.]+%\s*,\s*[\d.]+%(?:\s*,\s*[\d.]+)?\s*\)/i,
  /rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+(?:\s*,\s*[\d.]+)?\s*\)/i,
  /#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/i,
  /\b(red|green|blue|cyan|magenta|yellow|orange|gold|lime|navy|teal|crimson|violet|indigo|coral|salmon|maroon|olive|pink|purple|aqua|fuchsia|white|black|gray|grey|silver|hotpink|deepskyblue|tomato|peru|orchid|turquoise|sienna|chocolate)\b/i,
];

/**
 * Extracts the first CSS color value found in a syntax string.
 * @param {string} syntax - Full CSS declaration, e.g. "color: red;" or "box-shadow: 0 0 10px #fff;"
 * @returns {string|null} A CSS color string, or null if none detected.
 */
export function extractColor(syntax) {
  for (const pattern of COLOR_PATTERNS) {
    const match = syntax.match(pattern);
    if (match) return match[0];
  }
  return null;
}
