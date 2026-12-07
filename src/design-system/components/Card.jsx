import styled from "styled-components";

/** Outlined surface. Matches the thin ivory frames from the Figma file. */
const Card = styled.article`
  position: relative;
  background: ${({ theme }) => theme.color.surface};
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: ${({ theme }) => theme.radius.lg};
  padding: ${({ theme }) => theme.space[5]};
  transition:
    border-color ${({ theme }) => theme.motion.base},
    transform ${({ theme }) => theme.motion.base} ${({ theme }) => theme.motion.ease},
    box-shadow ${({ theme }) => theme.motion.base};
  &:hover {
    border-color: ${({ theme }) => theme.color.textMuted};
    transform: translateY(-3px);
    box-shadow: ${({ theme }) => theme.shadow.card};
  }
`;

export default Card;
