import React from "react";
import styled from "styled-components";
import Navbar from "./Navbar";
import Socials from "./Socials";
import { Container, Text } from "../design-system";

const Main = styled.main`
  flex: 1;
  padding-block: ${({ theme }) => `${theme.space[6]} ${theme.space[8]}`};
`;

const Footer = styled.footer`
  border-top: 1px solid ${({ theme }) => theme.color.border};
  padding-block: ${({ theme }) => theme.space[5]};
  > div {
    display: flex;
    flex-wrap: wrap;
    gap: ${({ theme }) => theme.space[4]};
    justify-content: space-between;
    align-items: center;
  }
`;

/** Shared page frame: nav, main content and footer. */
const PageShell = ({ children, wide, hideFooter }) => (
  <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", overflowX: "clip" }}>
    <a href="#content" className="skip-link">
      Skip to content
    </a>
    <Navbar />
    <Main id="content">
      <Container $wide={wide}>{children}</Container>
    </Main>
    {!hideFooter && (
      <Footer>
        <Container>
          <Text $size="sm" $tone="muted">
            Designed and built by Nisha Chauhan. Book data from Google Books.
          </Text>
          <Socials />
        </Container>
      </Footer>
    )}
  </div>
);

export default PageShell;
