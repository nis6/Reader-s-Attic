import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";
import PageShell from "../components/PageShell";
import Socials from "../components/Socials";
import { AccentWord, Button, Heading, Stack, Text, media } from "../design-system";
import { illustrations } from "../assets";

const Hero = styled.section`
  position: relative;
  display: grid;
  gap: ${({ theme }) => theme.space[7]};
  padding-top: ${({ theme }) => theme.space[6]};
  ${media.lg} {
    min-height: calc(100vh - 14rem);
    padding-top: ${({ theme }) => theme.space[8]};
  }
`;

const Title = styled(Heading)`
  font-size: ${({ theme }) => theme.fontSize.display};
  font-weight: ${({ theme }) => theme.fontWeight.regular};
  line-height: 1.05;
`;

const Intro = styled(Text)`
  max-width: 28rem;
  font-size: ${({ theme }) => theme.fontSize.md};
  line-height: ${({ theme }) => theme.lineHeight.normal};
`;

const Scene = styled.picture`
  display: block;
  img {
    width: 100%;
    height: auto;
  }
  ${media.lg} {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: -1;
  }
`;

const SocialCorner = styled.div`
  justify-self: end;
  ${media.lg} {
    position: absolute;
    right: 0;
    bottom: calc(-1 * ${({ theme }) => theme.space[7]});
  }
`;

const Home = () => (
  <PageShell wide hideFooter>
    <Hero>
      <Stack $gap={5} $align="flex-start">
        <Title as="h1">
          Reader&apos;s
          <br />
          <AccentWord accent={[1, 5]}>ATTIC</AccentWord>
        </Title>
        <Intro>
          A cosy attic for your reading life. Tell it a mood and it finds your next book. Show it your bookshelf and it
          draws your library, one spine at a time. Pin the articles that stay with you, with what you thought.
        </Intro>
        <Stack $gap={3} $align="flex-start">
          <Stack $direction="row" $gap={3} $wrap>
            <Button as={Link} to="/ask" $variant="primary">
              Ask the attic
            </Button>
            <Button as={Link} to="/shelf">
              Open my shelf
            </Button>
          </Stack>
          <Button as={Link} to="/import" $variant="solid">
            Photograph my books
          </Button>
        </Stack>
      </Stack>
      <Scene>
        <source media="(min-width: 1024px)" srcSet={illustrations.homeDesktop} />
        <source media="(min-width: 600px)" srcSet={illustrations.homeTablet} />
        <img
          src={illustrations.homeMobile}
          alt="Illustration: a reader in a cosy attic next to a figure on a spaceship"
        />
      </Scene>
      <SocialCorner>
        <Socials />
      </SocialCorner>
    </Hero>
  </PageShell>
);

export default Home;
