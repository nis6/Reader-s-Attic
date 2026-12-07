/**
 * Generative book spines.
 *
 * Every book gets a spine that is unique but stable: the same book always draws the same way,
 * on every device, because all randomness is seeded from the book's id.
 *
 *   width   ← page count   (a 900-page brick is visibly fatter than a novella)
 *   height  ← seeded, nudged by page count
 *   colour  ← seeded pick from the brand's spine ink
 *   pattern ← the book's first category, so a shelf of the same genre rhymes visually
 */
import { color } from "../design-system/tokens";

/** FNV-1a: a tiny, fast, well-spread string hash. */
export function hash(str = "") {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Mulberry32: a seeded PRNG, returns floats in [0, 1). */
export function seeded(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const PATTERNS = ["bands", "dots", "hatch", "block", "planet", "plain"];

const LIGHT_INKS = new Set(["#ECA400", "#EAE1CD", "#D9D4CA", "#8D8572"]);
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

/** Describe a spine as plain data. Rendering lives in <Spine>, so this stays testable. */
export function spineFor(book) {
  const rand = seeded(hash(book.id || book.title));
  const pages = Number(book.pageCount) || 220 + Math.round(rand() * 200);

  const width = Math.round(clamp(20 + pages / 16, 26, 64));
  const height = Math.round(clamp(168 + rand() * 52 + pages / 40, 160, 236));

  const ink = color.spine[Math.floor(rand() * color.spine.length)];
  let accent = color.spine[Math.floor(rand() * color.spine.length)];
  if (accent === ink) accent = color.spine[(color.spine.indexOf(ink) + 3) % color.spine.length];

  const genre = book.categories?.[0];
  const pattern = genre ? PATTERNS[hash(genre) % PATTERNS.length] : PATTERNS[Math.floor(rand() * PATTERNS.length)];

  return {
    width,
    height,
    ink,
    accent,
    text: LIGHT_INKS.has(ink) ? color.textOnLight : color.text,
    pattern,
    /** A few books on every shelf wear a small foil dot at the foot, like a publisher's mark. */
    mark: rand() > 0.55,
    pages,
  };
}

/** Short, spine-friendly title: drop subtitles, keep it to what fits. */
export function spineTitle(title = "", height = 200) {
  const main = title.split(/[:(]/)[0].trim();
  const max = Math.floor((height - 56) / 6.6);
  return main.length > max ? `${main.slice(0, max - 1).trim()}…` : main;
}
