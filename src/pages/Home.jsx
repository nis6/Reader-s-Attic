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
  max-width: 26rem;
  font-size: ${({ theme }) => theme.fontSize.lg};
  line-height: ${({ theme }) => theme.lineHeight.relaxed};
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
          Here is your space-ship. It takes you to a unique digital space, where you zone into a world full of words
          &amp; tales.
        </Intro>
        <Stack $direction="row" $gap={3} $wrap>
          <Button as={Link} to="/search" $variant="solid">
            Search the library
          </Button>
          <Button as={Link} to="/favourites">
            My favourites
          </Button>
        </Stack>
        <Socials />
      </Stack>
      <Scene>
        <source media="(min-width: 1024px)" srcSet={illustrations.homeDesktop} />
        <source media="(min-width: 600px)" srcSet={illustrations.homeTablet} />
        <img
          src={illustrations.homeMobile}
          alt="Illustration: a reader in a cosy attic next to a figure on a spaceship"
        />
      </Scene>
    </Hero>
  </PageShell>
);

export default Home;
