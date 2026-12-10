import styled, { css } from "styled-components";

const variants = {
  outline: css`
    border: 1px solid ${({ theme }) => theme.color.textMuted};
    color: ${({ theme }) => theme.color.text};
    &:hover:not(:disabled) {
      border-color: ${({ theme }) => theme.color.text};
      background: rgba(245, 249, 233, 0.06);
    }
  `,
  solid: css`
    background: ${({ theme }) => theme.color.text};
    color: ${({ theme }) => theme.color.textOnLight};
    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.color.accent.beige};
    }
  `,
  primary: css`
    background: ${({ theme }) => theme.color.accent.marigold};
    color: ${({ theme }) => theme.color.textOnLight};
    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.color.accent.beige};
    }
  `,
  /** Outline at rest; fills with an accent on hover and focus. Pick the accent with $tint. */
  tinted: css`
    border: 1px solid ${({ theme }) => theme.color.textMuted};
    color: ${({ theme }) => theme.color.text};
    &:hover:not(:disabled),
    &:focus-visible {
      background: ${({ theme, $tint = "marigold" }) => theme.color.accent[$tint]};
      border-color: ${({ theme, $tint = "marigold" }) => theme.color.accent[$tint]};
      color: ${({ theme, $tint = "marigold" }) => theme.color.onAccent[$tint]};
    }
  `,
  ghost: css`
    color: ${({ theme }) => theme.color.textSubtle};
    &:hover:not(:disabled) {
      color: ${({ theme }) => theme.color.text};
    }
  `,
};

const sizes = {
  sm: css`
    padding: ${({ theme }) => `${theme.space[1]} ${theme.space[3]}`};
    font-size: ${({ theme }) => theme.fontSize.sm};
  `,
  md: css`
    min-height: 2.75rem; /* 44px touch target */
    padding: ${({ theme }) => `${theme.space[2]} ${theme.space[5]}`};
    font-size: ${({ theme }) => theme.fontSize.md};
  `,
};

/**
 * Button. Props: $variant = "outline" | "tinted" | "solid" | "primary" | "ghost", $size = "sm" | "md",
 * $tint = accent name for "tinted" (marigold | coral | pine | beige).
 */
const Button = styled.button.attrs(({ type }) => ({ type: type || "button" }))`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space[2]};
  border-radius: ${({ theme }) => theme.radius.pill};
  font-family: ${({ theme }) => theme.font.display};
  letter-spacing: 0.02em;
  text-decoration: none;
  white-space: nowrap;
  transition:
    background ${({ theme }) => theme.motion.base},
    border-color ${({ theme }) => theme.motion.base},
    color ${({ theme }) => theme.motion.base},
    transform ${({ theme }) => theme.motion.fast};
  &:focus-visible {
    border-radius: ${({ theme }) => theme.radius.pill};
    box-shadow:
      0 0 0 2px ${({ theme }) => theme.color.bg},
      0 0 0 4px ${({ theme }) => theme.color.focus};
  }
  &:active:not(:disabled) {
    transform: translateY(1px);
  }
  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  ${({ $variant = "outline" }) => variants[$variant]}
  ${({ $size = "md" }) => sizes[$size]}
`;

export default Button;
