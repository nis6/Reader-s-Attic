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
    floor: "M0 339H919",
  },
  stacked: {
    viewBox: "380 60 540 645",
    atticAt: [0, 0],
    outsideAt: [-480, 350],
    floor: "M380 339H885",
    // The figure walks right along a paved strip off the ellipse, then up a line to the attic floor
    drop: "M872 339V645",
    walk: "M780 631H872M778 645H872M801 631V645M824 631V645M847 631V645",
  },
};

/** The white picture frame on the attic wall; the pinned index card takes its place. */
const FRAME_KEYS = new Set([40, 41, 44, 45, 48, 49, 50, 53].map((i) => `attic-${i}`));
const CARD = { x: 676, y: 216, w: 46 };

/**
 * A paved path from the attic floor to the edge of the feed's ellipse (desktop only).
 * Two edges plus paving-slab joints, so it reads as a pavement rather than a triangle.
 */
// Wide at the attic, narrowing toward the feed, with joints closer together in the distance (perspective).
const PAVE = {
  from: [
    [888, 339],
    [980, 339],
  ],
  to: [
    [1008, 303.5],
    [1038, 307.5],
  ],
  joints: [0.32, 0.57, 0.75, 0.88],
};
const lerp = (a, b, t) => a + (b - a) * t;
const at = (edge, t) => [lerp(PAVE.from[edge][0], PAVE.to[edge][0], t), lerp(PAVE.from[edge][1], PAVE.to[edge][1], t)];
const pavement = [
  `M${PAVE.from[0].join(" ")}L${PAVE.to[0].join(" ")}`,
  `M${PAVE.from[1].join(" ")}L${PAVE.to[1].join(" ")}`,
  ...PAVE.joints.map((t) => `M${at(0, t).join(" ")}L${at(1, t).join(" ")}`),
].join("");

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

        {layout === "wide" && <path d={pavement} stroke={theme.color.text} strokeLinecap="round" fill="none" />}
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
