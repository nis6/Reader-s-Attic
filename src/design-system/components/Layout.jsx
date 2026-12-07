import styled from "styled-components";

/** Centred page container with responsive gutters. */
export const Container = styled.div`
  width: 100%;
  max-width: ${({ theme, $wide }) => ($wide ? "90rem" : theme.layout.maxWidth)};
  margin-inline: auto;
  padding-inline: ${({ theme }) => theme.layout.gutter};
`;

/** Flex stack. Props: $direction, $gap (space token), $align, $justify, $wrap */
export const Stack = styled.div`
  display: flex;
  flex-direction: ${({ $direction = "column" }) => $direction};
  gap: ${({ theme, $gap = 4 }) => theme.space[$gap]};
  align-items: ${({ $align = "stretch" }) => $align};
  justify-content: ${({ $justify = "flex-start" }) => $justify};
  flex-wrap: ${({ $wrap }) => ($wrap ? "wrap" : "nowrap")};
`;
