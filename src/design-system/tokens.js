/**
 * Reader's Attic design tokens.
 * Raw values live in `palette`; components should use the semantic `color` names.
 */

export const palette = {
  midnight: "#0D1F22", // main background
  midnight700: "#15292D",
  midnight600: "#1E3539", // blob, raised surfaces
  ivory: "#F5F9E9",
  ivoryMuted: "#818C85",
  pine: "#0B7A75",
  coral: "#DB5461", // was "indianred"
  marigold: "#ECA400",
  beige: "#EAE1CD",
  sand: "#D9D4CA",
  haze: "#8D8572",
  grey: "#A4A3A4",
  night: "#2F2E41",
  /** Ink only, never a fill: text on coral, where midnight reaches just 4.4:1. */
  ink: "#000000",
};

export const color = {
  bg: palette.midnight,
  surface: palette.midnight700,
  surfaceRaised: palette.midnight600,
  text: palette.ivory,
  textMuted: palette.ivoryMuted,
  textSubtle: palette.grey,
  /** Quiet but AA on raised surfaces and the menu blob (8.7:1), for resting nav labels. */
  textSoft: palette.sand,
  textOnLight: palette.midnight,
  border: "rgba(245, 249, 233, 0.16)",
  borderStrong: palette.ivory,
  focus: palette.marigold,
  accent: {
    coral: palette.coral,
    pine: palette.pine,
    marigold: palette.marigold,
    beige: palette.beige,
  },
  /** Readable text on each accent fill (AA): midnight on marigold 8:1, black on coral 5.4:1, ivory on pine 4.8:1. */
  onAccent: {
    coral: palette.ink,
    pine: palette.ivory,
    marigold: palette.midnight,
    beige: palette.midnight,
  },
  danger: palette.coral,
  overlay: "rgba(5, 12, 13, 0.72)",
  /** Reading status, used by the shelf, chips and the progress bar */
  status: {
    want: palette.marigold,
    reading: palette.pine,
    finished: palette.coral,
  },
  /** Ink used to draw generative spines. Order matters: spine colours are picked from it by hash. */
  spine: [
    palette.coral,
    palette.pine,
    palette.marigold,
    palette.beige,
    palette.night,
    palette.haze,
    palette.sand,
    "#3E5C5F",
  ],
  wood: "rgba(245, 249, 233, 0.5)",
};

export const font = {
  display: "'Kulim Park', system-ui, sans-serif",
  body: "'Monda', system-ui, sans-serif",
};

/** Modular type scale (ratio 1.333, perfect fourth), base 16px */
export const fontSize = {
  xs: "0.75rem",
  sm: "0.875rem",
  md: "1rem",
  lg: "1.333rem",
  xl: "1.777rem",
  "2xl": "2.369rem",
  "3xl": "3.157rem",
  "4xl": "4.209rem",
  display: "clamp(3.5rem, 9vw, 5.6rem)",
};

export const fontWeight = { light: 200, regular: 300, medium: 400, bold: 600 };

export const lineHeight = { tight: 1.1, snug: 1.3, normal: 1.6, relaxed: 1.9 };

/** 4px spacing grid */
export const space = {
  0: "0",
  1: "0.25rem",
  2: "0.5rem",
  3: "0.75rem",
  4: "1rem",
  5: "1.5rem",
  6: "2rem",
  7: "3rem",
  8: "4rem",
  9: "6rem",
};

export const radius = { sm: "0.375rem", md: "0.75rem", lg: "1.25rem", pill: "999px" };

export const shadow = {
  cover: "4px 4px 0 0 rgba(245, 249, 233, 0.18)",
  card: "0 12px 32px rgba(0, 0, 0, 0.28)",
  focus: `0 0 0 3px ${palette.marigold}`,
};

export const breakpoint = { sm: 480, md: 768, lg: 1024, xl: 1280 };

export const motion = {
  fast: "120ms",
  base: "200ms",
  slow: "400ms",
  slower: "700ms",
  ease: "cubic-bezier(0.2, 0.8, 0.2, 1)",
  /** Slight overshoot, for things that "pop" like a spine being pulled off the shelf */
  spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  /** Stagger step for lists that enter one after another */
  stagger: 40,
};

export const zIndex = { base: 1, nav: 10, menu: 20, drawer: 50, modal: 100, toast: 200 };

export const layout = { maxWidth: "72rem", gutter: "clamp(1rem, 4vw, 3rem)" };
