import { palette } from "../design-system/tokens";

/**
 * A flat push pin drawn in the same language as the attic's illustrations:
 * solid palette fills, one outline weight, no gradients, gloss or transparency.
 * Replaces the 📌 emoji, whose steel needle and glossy plastic clashed with the art.
 */
const PushPin = ({ color = palette.coral, outline = palette.midnight, size = 24, tilt = -24, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" {...rest}>
    <g transform={`rotate(${tilt} 12 12)`} stroke={outline} strokeWidth="1.5" strokeLinejoin="round">
      <path d="M12 15.5V22.5" strokeLinecap="round" />
      <rect x="8.25" y="1.75" width="7.5" height="4" rx="1.5" fill={color} />
      <path d="M10 5.75H14L14.75 10.25H9.25L10 5.75Z" fill={color} />
      <rect x="6.25" y="10.25" width="11.5" height="5" rx="1.75" fill={color} />
    </g>
  </svg>
);

export default PushPin;
