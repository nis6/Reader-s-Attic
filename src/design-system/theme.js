import * as tokens from "./tokens";

export const theme = { ...tokens };

/** Mobile-first media query helpers: ${media.md} { ... } */
export const media = Object.fromEntries(
  Object.entries(tokens.breakpoint).map(([key, px]) => [key, `@media (min-width: ${px}px)`]),
);

/** The four accent colours, in brand order. Used for the multicolour letters. */
export const accentCycle = [
  tokens.color.accent.coral,
  tokens.color.accent.pine,
  tokens.color.accent.marigold,
  tokens.color.accent.beige,
];
