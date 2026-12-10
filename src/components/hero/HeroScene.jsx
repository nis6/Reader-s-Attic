import React, { useId } from "react";
import styled, { css, keyframes, useTheme } from "styled-components";
import { attic, outside, roof } from "./scenePaths";
import PinnedIndexCard from "./PinnedIndexCard";

/**
 * The home hero scene, drawn inline so parts can be recoloured and animated.
 *
 * Inside the attic: a warm marigold glow that breathes, and a flickering lamp cone.
 * Outside (the figure in the feed) is Nisha's original art with its curves and lines; coolFeed dims it and swaps
 * its marigold for haze, so the attic is the only warm light.
 *
 * layout="wide"    desktop: attic and feed side by side on one floor line
 * layout="stacked" tablet and phone: attic up top, the feed below
 */

// Where the two groups sit in each layout (the art's own coordinates are the desktop file's).
const LAYOUTS = {
  wide: {
    viewBox: "0 0 1292 356",
    atticAt: [0, 0],
    outsideAt: [0, 0],
    floor: "M0 339H885",
  },
  stacked: {
    viewBox: "380 60 540 735",
    atticAt: [0, 0],
    outsideAt: [-480, 440],
    floor: "M380 339H885",
    // The figure walks left along a paved strip off the ellipse, then up a line to the attic floor
    drop: "M392 339V735",
    walk: "M490 721H392M492 735H392M469 721V735M446 721V735M423 721V735",
  },
};

/** The white picture frame on the attic wall; the pinned index card takes its place. */
const FRAME_KEYS = new Set([40, 41, 44, 45, 48, 49, 50, 53].map((i) => `attic-${i}`));
const CARD = { x: 676, y: 216, w: 46 };

/**
 * A paved path from the attic's far corner to the front of the feed's ellipse (desktop only).
 * Slabs laid in a running bond (rows alternate 2 and 3 stones), shrinking with distance, so it reads
 * as pavement rather than a ladder.
 */
const PAVE = {
  near: [
    [868, 347],
    [968, 347],
  ],
  far: [
    [1003, 303.5],
    [1041, 307.5],
  ],
  rows: [0, 0.27, 0.49, 0.67, 0.81, 0.92, 1],
  gap: 1.6,
};
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
const edge = (side, t) => mix(PAVE.near[side], PAVE.far[side], t);
/** Shrink a quad toward its centre so neighbouring slabs show a joint. */
const inset = (quad, d) => {
  const cx = quad.reduce((n, p) => n + p[0], 0) / 4;
  const cy = quad.reduce((n, p) => n + p[1], 0) / 4;
  return quad.map(([x, y]) => {
    const len = Math.hypot(x - cx, y - cy) || 1;
    return [x - ((x - cx) / len) * d, y - ((y - cy) / len) * d];
  });
};
const slabs = PAVE.rows.slice(0, -1).flatMap((t0, i) => {
  const t1 = PAVE.rows[i + 1];
  const cuts = i % 2 ? [0, 0.5, 1] : [0, 0.3, 0.68, 1];
  const scale = 1 - t0 * 0.6; // joints thin out in the distance
  return cuts.slice(0, -1).map((s0, j) => {
    const s1 = cuts[j + 1];
    const quad = [
      mix(edge(0, t0), edge(1, t0), s0),
      mix(edge(0, t0), edge(1, t0), s1),
      mix(edge(0, t1), edge(1, t1), s1),
      mix(edge(0, t1), edge(1, t1), s0),
    ];
    return `M${inset(quad, PAVE.gap * scale)
      .map((p) => p.map((n) => n.toFixed(1)).join(" "))
      .join("L")}Z`;
  });
});

const pulse = keyframes`
  0%, 100% { opacity: 0.55; }
  50% { opacity: 1; }
`;

const flicker = keyframes`
  0%, 100% { opacity: 1; }
  41% { opacity: 1; }
  42% { opacity: 0.7; }
  43% { opacity: 1; }
  77% { opacity: 1; }
  78% { opacity: 0.8; }
  80% { opacity: 1; }
`;

/* Animations only run when the reader hasn't asked for reduced motion. */
const motion = (rules) => css`
  @media (prefers-reduced-motion: no-preference) {
    ${rules}
  }
`;

const Wrap = styled.div`
  position: relative;
`;

const Svg = styled.svg`
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;

  .glow {
    ${motion(css`
      animation: ${pulse} 6s ease-in-out infinite;
    `)}
  }
  .lamp-light {
    ${motion(css`
      animation: ${flicker} 7s linear infinite;
    `)}
  }
`;

const Art = ({ items, colour, cool = true }) =>
  items.map(({ key, d, fill, stroke, opacity, token }) => (
    <path key={key} d={d} fill={cool && token ? colour(token) : fill || "none"} stroke={stroke} opacity={opacity} />
  ));

const HeroScene = ({ layout = "wide", withCard = true, coolFeed = true }) => {
  const theme = useTheme();
  const id = useId().replace(/:/g, "");
  const L = LAYOUTS[layout];
  const { marigold, coral } = theme.color.accent;
  const [vx, vy, vw, vh] = L.viewBox.split(" ").map(Number);
  const atticItems = withCard ? attic.filter((p) => !FRAME_KEYS.has(p.key)) : attic;
  const colour = (token) => (token === "coral" ? coral : theme.palette?.[token] || "#8D8572");

  return (
    <Wrap>
      <Svg
        viewBox={L.viewBox}
        role="img"
        aria-label="Illustration: a reader in a warm, lamp-lit attic next to a figure scrolling a phone out in the world"
      >
        <defs>
          <radialGradient id={`${id}-glow`} cx="0.5" cy="0.72" r="0.62">
            <stop offset="0" stopColor={marigold} stopOpacity="0.32" />
            <stop offset="1" stopColor={marigold} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-path`} gradientUnits="userSpaceOnUse" x1="1084" y1="0" x2="822" y2="0">
            <stop offset="0" stopColor={theme.color.textMuted} />
            <stop offset="1" stopColor={marigold} />
          </linearGradient>
          <clipPath id={`${id}-room`}>
            <path d={roof[0].d} />
          </clipPath>
        </defs>

        {L.drop && <path d={L.drop} stroke={theme.color.text} />}
        {L.walk && <path d={L.walk} stroke={theme.color.text} strokeLinecap="round" />}
        {/* Outside: the feed (original art) */}
        <g transform={`translate(${L.outsideAt.join(" ")})`}>
          {/* The figure and the feed dim; Nisha's white curves stay bright */}
          <g opacity={coolFeed ? 0.62 : 1}>
            <Art items={outside.filter((p) => !p.stroke)} colour={colour} cool={coolFeed} />
          </g>
          <Art items={outside.filter((p) => p.stroke)} colour={colour} />
        </g>

        <g transform={`translate(${L.atticAt.join(" ")})`}>
          {/* Warm light inside the attic, slowly breathing */}
          <g clipPath={`url(#${id}-room)`}>
            <rect className="glow" x="400" y="70" width="490" height="290" fill={`url(#${id}-glow)`} />
            <path className="lamp-light" d="M580 212H625L672 339H533Z" fill={marigold} fillOpacity="0.14" />
          </g>
          <path d={L.floor} stroke={theme.color.text} />
          <Art items={roof} colour={colour} />
          <Art items={atticItems} colour={colour} />
        </g>

        {layout === "wide" && (
          <g fill={theme.color.surfaceRaised} stroke={theme.color.text} strokeWidth="0.8" strokeLinejoin="round">
            {slabs.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
        )}
      </Svg>
      {withCard && (
        <PinnedIndexCard
          placement={layout === "wide" ? "side" : "below"}
          style={{
            left: `${((CARD.x - vx) / vw) * 100}%`,
            top: `${((CARD.y - vy) / vh) * 100}%`,
            width: `${(CARD.w / vw) * 100}%`,
          }}
        />
      )}
    </Wrap>
  );
};

export default HeroScene;
