import styled from "styled-components";

/** Heading. Props: as (h1..h4), $size (fontSize token), $weight (fontWeight token) */
export const Heading = styled.h2`
  font-family: ${({ theme }) => theme.font.display};
  font-size: ${({ theme, $size = "xl" }) => theme.fontSize[$size]};
  font-weight: ${({ theme, $weight = "regular" }) => theme.fontWeight[$weight]};
  line-height: ${({ theme }) => theme.lineHeight.tight};
  letter-spacing: -0.01em;
`;

/** Body text. Props: $size, $tone = "default" | "muted" | "subtle", $clamp (number of lines) */
export const Text = styled.p`
  font-size: ${({ theme, $size = "md" }) => theme.fontSize[$size]};
  line-height: ${({ theme, $leading = "normal" }) => theme.lineHeight[$leading]};
  color: ${({ theme, $tone = "default" }) =>
    ({ default: theme.color.text, muted: theme.color.textMuted, subtle: theme.color.textSubtle })[$tone]};
  ${({ $clamp }) =>
    $clamp && `display: -webkit-box; -webkit-line-clamp: ${$clamp}; -webkit-box-orient: vertical; overflow: hidden;`}
`;

/** Small uppercase label, e.g. "Search any" */
export const Eyebrow = styled.span`
  display: block;
  font-family: ${({ theme }) => theme.font.display};
  font-size: ${({ theme }) => theme.fontSize.sm};
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.color.textMuted};
`;
