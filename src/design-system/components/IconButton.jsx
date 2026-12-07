import styled from "styled-components";

/** Square, icon-only button. Always pass an aria-label. Use $tone="accent" for the active state. */
const IconButton = styled.button.attrs(({ type }) => ({ type: type || "button" }))`
  display: inline-grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: ${({ theme }) => theme.radius.md};
  color: ${({ theme, $tone }) => ($tone === "accent" ? theme.color.accent.coral : theme.color.textSubtle)};
  transition:
    color ${({ theme }) => theme.motion.base},
    transform ${({ theme }) => theme.motion.base} ${({ theme }) => theme.motion.ease};
  &:hover {
    color: ${({ theme, $tone }) => ($tone === "accent" ? theme.color.accent.coral : theme.color.text)};
    transform: translateY(-2px);
  }
  &:active {
    transform: scale(0.92);
  }
  svg {
    width: 1.6rem;
    height: 1.6rem;
  }
`;

export default IconButton;
