import React from "react";
import styled from "styled-components";
import { Stack } from "./Layout";
import { Heading, Text } from "./Typography";

const Underlined = styled(Heading)`
  border-bottom: 1px solid ${({ theme, $accent }) => theme.color.accent[$accent]};
  padding-bottom: ${({ theme }) => theme.space[1]};
`;

/** Illustration + one line message + optional action. $accent picks the underline colour. */
const EmptyState = ({ illustration, title, children, action, accent = "marigold" }) => (
  <Stack $align="center" $gap={5} style={{ textAlign: "center", paddingBlock: "2rem" }}>
    <Underlined as="h2" $size="xl" $accent={accent}>
      {title}
    </Underlined>
    {children && (
      <Text $tone="muted" style={{ maxWidth: "32rem" }}>
        {children}
      </Text>
    )}
    {action}
    {illustration && <img src={illustration} alt="" style={{ width: "min(22rem, 70vw)", marginTop: "1rem" }} />}
  </Stack>
);

export default EmptyState;
