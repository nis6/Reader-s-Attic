import React, { memo } from "react";
import styled from "styled-components";
import { hash, seeded } from "../lib/spine";
import { color } from "../design-system/tokens";

/**
 * A clipping pinned to the wall: a slip of paper with a seeded tilt, a torn bottom edge,
 * a coloured push pin, the piece's headline, and the reader's own thought.
 * Like the spines, every visual decision is seeded from the clipping's id, so it is stable.
 */

const PINS = [color.accent.coral, color.accent.pine, color.accent.marigold, "#2F2E41"];

/** A torn paper edge as a CSS polygon: straight on three sides, ragged along the bottom. */
function tornEdge(rand) {
  const points = ["0% 0%", "100% 0%"];
  const teeth = 14;
  for (let i = teeth; i >= 0; i -= 1) {
    const x = (i / teeth) * 100;
    const y = 100 - rand() * 2.6;
    points.push(`${x.toFixed(1)}% ${y.toFixed(2)}%`);
  }
  return `polygon(${points.join(", ")})`;
}

export function clippingLook(id) {
  const rand = seeded(hash(id));
  return {
    tilt: (rand() * 3.2 - 1.6).toFixed(2),
    pin: PINS[Math.floor(rand() * PINS.length)],
    pinX: 35 + Math.round(rand() * 30),
    edge: tornEdge(rand),
  };
}

const Paper = styled.button`
  position: relative;
  display: block;
  width: 100%;
  text-align: left;
  color: ${({ theme }) => theme.color.textOnLight};
  transform: rotate(${({ $tilt }) => $tilt}deg);
  transition:
    transform ${({ theme }) => theme.motion.slow} ${({ theme }) => theme.motion.spring},
    filter ${({ theme }) => theme.motion.base};
  filter: drop-shadow(0 10px 14px rgba(0, 0, 0, 0.35));
  &:hover,
  &:focus-visible {
    transform: rotate(0deg) translateY(-4px) scale(1.01);
    filter: drop-shadow(0 18px 24px rgba(0, 0, 0, 0.45));
  }
  &:focus-visible {
    box-shadow: none;
    outline: 2px solid ${({ theme }) => theme.color.focus};
    outline-offset: 6px;
  }
  @media (prefers-reduced-motion: reduce) {
    transform: none;
    &:hover,
    &:focus-visible {
      transform: none;
    }
  }
`;

const Sheet = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space[3]};
  padding: ${({ theme }) => `${theme.space[6]} ${theme.space[5]} ${theme.space[6]}`};
  background: ${({ theme }) => theme.color.text};
  clip-path: ${({ $edge }) => $edge};
`;

const Pin = styled.span`
  position: absolute;
  top: -7px;
  left: ${({ $x }) => $x}%;
  z-index: 1;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, rgba(255, 255, 255, 0.55), transparent 45%), ${({ $c }) => $c};
  box-shadow: 2px 3px 3px rgba(0, 0, 0, 0.45);
`;

const Site = styled.span`
  font-family: ${({ theme }) => theme.font.display};
  font-size: ${({ theme }) => theme.fontSize.xs};
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #5b6661;
`;

const Title = styled.span`
  font-family: ${({ theme }) => theme.font.display};
  font-size: ${({ theme }) => theme.fontSize.lg};
  line-height: ${({ theme }) => theme.lineHeight.snug};
`;

const Photo = styled.img`
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  filter: grayscale(1) contrast(1.05);
  mix-blend-mode: multiply;
  transition: filter ${({ theme }) => theme.motion.slow};
  ${Paper}:hover &, ${Paper}:focus-visible & {
    filter: none;
  }
`;

const Thought = styled.span`
  display: block;
  font-size: ${({ theme }) => theme.fontSize.sm};
  line-height: ${({ theme }) => theme.lineHeight.normal};
  padding-left: ${({ theme }) => theme.space[3]};
  border-left: 2px solid ${({ theme }) => theme.color.accent.marigold};
`;

/** The quote sits on its own ruled index card, tucked at the foot of the clipping. */
const Quote = styled.span`
  display: block;
  margin: ${({ theme }) => `${theme.space[1]} -${theme.space[2]} 0`};
  padding: ${({ theme }) => `${theme.space[2]} ${theme.space[3]}`};
  font-size: ${({ theme }) => theme.fontSize.sm};
  font-style: italic;
  line-height: 1.5rem;
  background:
    repeating-linear-gradient(
      to bottom,
      transparent 0,
      transparent calc(1.5rem - 1px),
      rgba(11, 122, 117, 0.25) calc(1.5rem - 1px),
      rgba(11, 122, 117, 0.25) 1.5rem
    ),
    ${({ theme }) => theme.color.accent.beige};
  border-top: 2px solid ${({ theme }) => theme.color.accent.coral};
`;

/** A quote saved on its own is an index card: ruled, beige, the passage first and the source small. */
const Card = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space[3]};
  padding: ${({ theme }) => `${theme.space[6]} ${theme.space[5]} ${theme.space[5]}`};
  background:
    linear-gradient(
      to bottom,
      transparent 2.6rem,
      rgba(219, 84, 97, 0.55) 2.6rem,
      rgba(219, 84, 97, 0.55) calc(2.6rem + 1px),
      transparent calc(2.6rem + 1px)
    ),
    repeating-linear-gradient(
      to bottom,
      transparent 0,
      transparent calc(1.6rem - 1px),
      rgba(11, 122, 117, 0.22) calc(1.6rem - 1px),
      rgba(11, 122, 117, 0.22) 1.6rem
    ),
    ${({ theme }) => theme.color.accent.beige};
  border-radius: 2px;
`;

const Passage = styled.span`
  font-family: ${({ theme }) => theme.font.display};
  font-size: ${({ theme }) => theme.fontSize.lg};
  line-height: 1.6rem;
  &::before {
    content: "“";
    color: ${({ theme }) => theme.color.accent.coral};
  }
  &::after {
    content: "”";
    color: ${({ theme }) => theme.color.accent.coral};
  }
`;

const Source = styled.span`
  font-size: ${({ theme }) => theme.fontSize.xs};
  color: #5b6661;
  letter-spacing: 0.04em;
`;

const Clipping = ({ clip, onOpen, index = 0 }) => {
  const look = clippingLook(clip.id);
  if (clip.kind === "quote") {
    return (
      <Paper
        type="button"
        $tilt={look.tilt}
        onClick={() => onOpen?.(clip)}
        aria-label={`Quote: ${clip.quote}. From ${clip.title || clip.site}. Open`}
      >
        <Pin $c={look.pin} $x={look.pinX} aria-hidden="true" />
        <Card>
          <Passage>{clip.quote}</Passage>
          {clip.thought && <Thought>{clip.thought}</Thought>}
          <Source>
            — {clip.title || clip.site}
            {clip.title && clip.site ? `, ${clip.site}` : ""}
          </Source>
        </Card>
      </Paper>
    );
  }
  return (
    <Paper
      type="button"
      $tilt={look.tilt}
      onClick={() => onOpen?.(clip)}
      aria-label={`${clip.title || clip.site}. ${clip.thought ? `Your thought: ${clip.thought}` : "No thought yet"}. Open`}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <Pin $c={look.pin} $x={look.pinX} aria-hidden="true" />
      <Sheet $edge={look.edge}>
        <Site>
          {clip.site}
          {clip.sample ? " · sample" : ""}
        </Site>
        <Title>{clip.title || clip.url}</Title>
        {clip.image && (
          <Photo
            src={clip.image}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        )}
        {clip.thought && <Thought>{clip.thought}</Thought>}
        {clip.quote && <Quote>“{clip.quote}”</Quote>}
      </Sheet>
    </Paper>
  );
};

export default memo(Clipping);
