import React, { memo } from "react";
import { spineFor, spineTitle } from "../lib/spine";
import { color, font } from "../design-system/tokens";

/** Pattern layers, drawn inside the spine's clip path. Thin lines echo the line-art illustrations. */
function Pattern({ s, id }) {
  const { width: w, height: h, accent } = s;
  switch (s.pattern) {
    case "bands":
      return (
        <g fill={accent}>
          <rect y={14} width={w} height={4} />
          <rect y={22} width={w} height={1.5} />
          <rect y={h - 30} width={w} height={1.5} />
          <rect y={h - 26} width={w} height={4} />
        </g>
      );
    case "dots":
      return (
        <g fill={accent}>
          {Array.from({ length: 5 }, (_, i) => (
            <circle key={i} cx={w / 2} cy={12 + i * 6} r={1.4} />
          ))}
        </g>
      );
    case "hatch":
      return (
        <>
          <defs>
            <pattern
              id={`${id}-hatch`}
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line x1="0" y1="0" x2="0" y2="6" stroke={accent} strokeWidth="1.2" />
            </pattern>
          </defs>
          <rect y={h - 44} width={w} height={30} fill={`url(#${id}-hatch)`} />
        </>
      );
    case "block":
      return <rect y={h * 0.62} width={w} height={h * 0.16} fill={accent} />;
    case "planet":
      return (
        <g>
          <circle cx={w / 2} cy={20} r={Math.min(9, w / 3)} fill={accent} />
          <ellipse
            cx={w / 2}
            cy={20}
            rx={Math.min(15, w / 2 - 2)}
            ry={3}
            fill="none"
            stroke={color.text}
            strokeWidth="0.8"
          />
        </g>
      );
    default:
      return <rect y={10} width={w} height={0.8} fill={accent} />;
  }
}

/**
 * One generated spine as SVG. Pure and memoised: the same book always paints the same spine.
 * Decorative by default (aria-hidden); the wrapping control carries the accessible name.
 */
const Spine = ({ book, status, owned = book.owned }) => {
  const s = spineFor(book);
  const id = `spine-${String(book.id).replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const title = spineTitle(book.title, s.height);
  const fontSize = s.width < 32 ? 10 : 11.5;

  return (
    <svg
      width={s.width}
      height={s.height + 14}
      viewBox={`0 -14 ${s.width} ${s.height + 14}`}
      aria-hidden="true"
      focusable="false"
      style={{ overflow: "visible" }}
    >
      <defs>
        <clipPath id={`${id}-clip`}>
          <rect width={s.width} height={s.height} rx={2.5} />
        </clipPath>
        <linearGradient id={`${id}-shade`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.22" />
          <stop offset="0.18" stopColor="#fff" stopOpacity="0.10" />
          <stop offset="0.5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.28" />
        </linearGradient>
      </defs>

      {status === "reading" && (
        // A ribbon bookmark peeking out of the top: "I'm in the middle of this one".
        <path
          d={`M${s.width - 10} -12 h6 v18 l-3 -3 l-3 3 z`}
          fill={color.status.reading}
          stroke={color.text}
          strokeWidth="0.6"
        />
      )}

      <g clipPath={`url(#${id}-clip)`}>
        <rect width={s.width} height={s.height} fill={s.ink} />
        <Pattern s={s} id={id} />
        <rect width={s.width} height={s.height} fill={`url(#${id}-shade)`} />
      </g>

      <text
        transform={`translate(${s.width / 2 + fontSize / 3}, ${(s.height - 12) / 2}) rotate(-90)`}
        textAnchor="middle"
        fill={s.text}
        fontFamily={font.display}
        fontSize={fontSize}
        letterSpacing="0.04em"
      >
        {title}
      </text>

      {owned && (
        // A little bookplate near the head: this one lives on a real shelf too.
        <rect x={4} y={s.height - 30} width={s.width - 8} height={8} rx={1.5} fill={color.text} opacity="0.92" />
      )}

      {(s.mark || status === "finished") && (
        <circle
          cx={s.width / 2}
          cy={s.height - 10}
          r={status === "finished" ? 3.2 : 2}
          fill={status === "finished" ? color.status.finished : s.text}
          opacity={status === "finished" ? 1 : 0.6}
        />
      )}

      <rect width={s.width} height={s.height} rx={2.5} fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth="0.8" />
    </svg>
  );
};

export default memo(Spine);
