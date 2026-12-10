import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";
import PageShell from "../components/PageShell";
import Socials from "../components/Socials";
import { AccentWord, Button, Heading, Stack, Text, media } from "../design-system";
import HeroScene from "../components/hero/HeroScene";
import { CameraIcon, OwlIcon, ShelfIcon } from "../components/icons/LineIcons";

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

/* Sits above the scene, but only as wide as its content, so the attic card underneath stays clickable. */
const Copy = styled(Stack)`
  position: relative;
  z-index: 1;
  justify-self: start;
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

/** Three equal CTAs: one row from lg up (each as wide as the widest), stacked below. */
const Actions = styled.div`
  display: grid;
  grid-auto-flow: row;
  gap: ${({ theme }) => theme.space[3]};
  width: 100%;
  ${media.sm} {
    width: auto;
    min-width: 20rem;
  }
  ${media.lg} {
    grid-auto-flow: column;
    grid-auto-columns: 1fr;
  }
  > * {
    width: 100%;
    padding-inline: ${({ theme }) => theme.space[4]};
  }
`;

const Microcopy = styled(Text)`
  font-size: ${({ theme }) => theme.fontSize.sm};
  color: ${({ theme }) => theme.color.textMuted};
`;

const ctas = [
  { to: "/attic", label: "Open my attic", tint: "marigold", Icon: ShelfIcon },
  { to: "/owl", label: "Ask the attic dweller", tint: "coral", Icon: OwlIcon },
  { to: "/import", label: "Photograph my books", tint: "pine", Icon: CameraIcon },
];

const Scene = styled.div`
  .wide {
    display: none;
  }
  .stacked {
    max-width: 34rem;
    margin-inline: auto;
  }
  ${media.md} {
    .stacked {
      max-width: 28rem;
      margin-inline: auto 0;
      margin-top: calc(-1 * ${({ theme }) => theme.space[9]});
    }
  }
  ${media.lg} {
    position: absolute;
    /* Narrower than the hero so the attic roof clears the CTA row. */
    left: 18%;
    right: 0;
    bottom: 0;
    z-index: 0;
    .wide {
      display: block;
    }
    .stacked {
      display: none;
    }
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
      <Copy $gap={5} $align="flex-start">
        <Title as="h1">
          Reader&apos;s
          <br />
          <AccentWord accent={[1, 5]}>ATTIC</AccentWord>
        </Title>
        <Intro>
          A quiet attic for your reading life. Drop in the books, quotes, notes and articles that stay with you, and
          find them again when you only half remember them.
        </Intro>
        <Stack $gap={3} $align="flex-start">
          <Actions>
            {ctas.map(({ to, label, tint, Icon }) => (
              <Button key={to} as={Link} to={to} $variant="tinted" $tint={tint}>
                <Icon />
                {label}
              </Button>
            ))}
          </Actions>
          <Microcopy>Everything you save lives here. Ask the owl to find it.</Microcopy>
        </Stack>
      </Copy>
      <Scene>
        <div className="wide">
          <HeroScene layout="wide" />
        </div>
        <div className="stacked">
          <HeroScene layout="stacked" />
        </div>
      </Scene>
      <SocialCorner>
        <Socials />
      </SocialCorner>
    </Hero>
  </PageShell>
);

export default Home;
