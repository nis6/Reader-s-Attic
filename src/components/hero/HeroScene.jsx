import React, { useId } from "react";
import styled, { css, keyframes, useTheme } from "styled-components";
import { attic, outside, roof } from "./scenePaths";

/**
 * The home hero scene, drawn inline so parts can be recoloured and animated.
 *
 * Story: a figure scrolls alone in the cool, dim feed outside. One clean path leads from them
 * to a tiny attic, the only warm (marigold) light in the picture, where someone reads.
 *
 * layout="wide"    desktop: attic and feed side by side on one floor line
 * layout="stacked" tablet and phone: attic up top, the feed below, the path climbing between them
 */

// Where the two groups sit in each layout (the art's own coordinates are the desktop file's).
const LAYOUTS = {
  wide: {
    viewBox: "0 0 1292 372",
    atticAt: [0, 0],
    outsideAt: [0, 0],
    floor: "M0 339H798",
    path: "M1084 300C1072 326 1040 339 990 339H822",
    caption: { x: 960, y: 362, anchor: "middle", size: 15 },
  },
  stacked: {
    viewBox: "380 60 540 580",
    atticAt: [0, 0],
    outsideAt: [-480, 300],
    floor: "M380 339H798",
    path: "M604 602C760 612 862 522 880 442C894 380 870 339 822 339",
    caption: { x: 866, y: 384, anchor: "end", size: 22 },
  },
};

const DOOR = { x: 798, y: 300, w: 24, h: 39 };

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

const walk = keyframes`
  to { stroke-dashoffset: -40; }
`;

/* Animations only run when the reader hasn't asked for reduced motion. */
const motion = (rules) => css`
  @media (prefers-reduced-motion: no-preference) {
    ${rules}
  }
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
  .path {
    ${motion(css`
      animation: ${walk} 3s linear infinite;
    `)}
  }
  .caption {
    font-family: ${({ theme }) => theme.font.display};
    letter-spacing: 0.04em;
    fill: ${({ theme }) => theme.color.textMuted};
  }
`;

const Art = ({ items, colour }) =>
  items.map(({ key, d, fill, stroke, opacity, token }) => (
    <path key={key} d={d} fill={token ? colour(token) : fill || "none"} stroke={stroke} opacity={opacity} />
  ));

const HeroScene = ({ layout = "wide", children }) => {
  const theme = useTheme();
  const id = useId().replace(/:/g, "");
  const L = LAYOUTS[layout];
  const { marigold, coral } = theme.color.accent;
  const colour = (token) => (token === "coral" ? coral : theme.palette?.[token] || "#8D8572");

  return (
    <Svg
      viewBox={L.viewBox}
      role="img"
      aria-label="Illustration: someone scrolls alone in a cold, noisy feed. A path leads from them to a small warm attic where a reader sits under a lamp. Step out of the feed."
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

      {/* Outside: the feed, cooled and dimmed so the attic is the only warm light */}
      <g transform={`translate(${L.outsideAt.join(" ")})`} opacity="0.62">
        <Art items={outside} colour={colour} />
      </g>

      <g transform={`translate(${L.atticAt.join(" ")})`}>
        {/* Warm light inside the attic, slowly breathing */}
        <g clipPath={`url(#${id}-room)`}>
          <rect className="glow" x="400" y="70" width="490" height="290" fill={`url(#${id}-glow)`} />
          <path className="lamp-light" d="M580 212H625L672 339H533Z" fill={marigold} fillOpacity="0.14" />
        </g>
        <path d={L.floor} stroke={theme.color.text} />
        <Art items={roof} colour={colour} />
        <Art items={attic} colour={colour} />

        {/* The lit doorway the path leads to */}
        <rect
          className="glow"
          x={DOOR.x - 6}
          y={DOOR.y - 6}
          width={DOOR.w + 12}
          height={DOOR.h + 6}
          rx="8"
          fill={marigold}
          fillOpacity="0.25"
        />
        <path
          d={`M${DOOR.x} ${DOOR.y + DOOR.h}V${DOOR.y + 8}a${DOOR.w / 2} ${DOOR.w / 2} 0 0 1 ${DOOR.w} 0V${DOOR.y + DOOR.h}Z`}
          fill={marigold}
        />
        {children}
      </g>

      {/* One clean path from the figure to the door */}
      <path
        className="path"
        d={L.path}
        stroke={`url(#${id}-path)`}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="2 8"
        fill="none"
      />
      <text
        className="caption"
        x={L.caption.x}
        y={L.caption.y}
        fontSize={L.caption.size}
        textAnchor={L.caption.anchor}
        aria-hidden="true"
      >
        Step out of the feed.
      </text>
    </Svg>
  );
};

export default HeroScene;
