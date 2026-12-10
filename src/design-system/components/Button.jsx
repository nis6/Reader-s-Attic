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
    padding: ${({ theme }) => `${theme.space[2]} ${theme.space[5]}`};
    font-size: ${({ theme }) => theme.fontSize.md};
  `,
};

/** Button. Props: variant = "outline" | "solid" | "primary" | "ghost", size = "sm" | "md" */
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
