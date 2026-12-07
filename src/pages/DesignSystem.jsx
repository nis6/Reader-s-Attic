import React from "react";
import styled from "styled-components";
import PageShell from "../components/PageShell";
import BookCard from "../components/BookCard";
import {
  AccentWord,
  Button,
  Card,
  EmptyState,
  Eyebrow,
  Heading,
  IconButton,
  SearchField,
  Skeleton,
  Stack,
  Text,
  media,
  tokens,
} from "../design-system";
import { illustrations, sampleCover } from "../assets";
import { BsBookmarkHeart, BsBookmarkHeartFill } from "react-icons/bs";

const Section = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.space[5]};
  padding-block: ${({ theme }) => theme.space[7]};
  border-top: 1px solid ${({ theme }) => theme.color.border};
`;

const Swatches = styled.ul`
  list-style: none;
  display: grid;
  gap: ${({ theme }) => theme.space[4]};
  grid-template-columns: repeat(2, 1fr);
  ${media.md} {
    grid-template-columns: repeat(4, 1fr);
  }
  ${media.lg} {
    grid-template-columns: repeat(6, 1fr);
  }
`;

const Swatch = styled.li`
  display: grid;
  gap: ${({ theme }) => theme.space[2]};
  &::before {
    content: "";
    height: 4.5rem;
    border-radius: ${({ theme }) => theme.radius.md};
    border: 1px solid ${({ theme }) => theme.color.border};
    background: ${({ $value }) => $value};
  }
  code {
    font-size: ${({ theme }) => theme.fontSize.xs};
    color: ${({ theme }) => theme.color.textMuted};
  }
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: 9rem 1fr;
  align-items: baseline;
  gap: ${({ theme }) => theme.space[4]};
  code {
    font-size: ${({ theme }) => theme.fontSize.xs};
    color: ${({ theme }) => theme.color.textMuted};
  }
`;

const SpaceBar = styled.div`
  height: 0.75rem;
  width: ${({ $w }) => $w};
  background: ${({ theme }) => theme.color.accent.pine};
  border-radius: 2px;
`;

const sampleBook = {
  id: "design-system-sample",
  title: "A Little Life",
  authors: ["Hanya Yanagihara"],
  description:
    "When four classmates from a small Massachusetts college move to New York to make their way, they're broke, adrift, and buoyed only by their friendship and ambition.",
  cover: sampleCover,
  year: "2015",
  pageCount: 720,
  canPreview: false,
  infoLink: null,
};

const DesignSystem = () => {
  const [query, setQuery] = React.useState("");
  const [saved, setSaved] = React.useState(false);
  return (
    <PageShell>
      <Stack $gap={3} style={{ paddingBottom: "2rem" }}>
        <Eyebrow>Reader&apos;s Attic</Eyebrow>
        <Heading as="h1" $size="3xl" $weight="light">
          Design <AccentWord accent={[0, 6]}>system</AccentWord>
        </Heading>
        <Text $tone="muted" style={{ maxWidth: "40rem" }}>
          The tokens and components every screen is built from. Tokens live in <code>src/design-system/tokens.js</code>,
          and components in <code>src/design-system/components</code>.
        </Text>
      </Stack>

      <Section aria-labelledby="ds-colour">
        <Heading as="h2" id="ds-colour" $size="xl">
          Colour
        </Heading>
        <Swatches>
          {Object.entries(tokens.palette).map(([name, value]) => (
            <Swatch key={name} $value={value}>
              <Text $size="sm">{name}</Text>
              <code>{value}</code>
            </Swatch>
          ))}
        </Swatches>
      </Section>

      <Section aria-labelledby="ds-type">
        <Heading as="h2" id="ds-type" $size="xl">
          Typography
        </Heading>
        <Text $tone="muted">Kulim Park for display, Monda for reading. Perfect-fourth (1.333) scale.</Text>
        <Stack $gap={4}>
          {["4xl", "3xl", "2xl", "xl", "lg", "md", "sm"].map((size) => (
            <Row key={size}>
              <code>
                {size} · {tokens.fontSize[size]}
              </code>
              <Heading as="p" $size={size}>
                Words &amp; tales
              </Heading>
            </Row>
          ))}
        </Stack>
      </Section>

      <Section aria-labelledby="ds-space">
        <Heading as="h2" id="ds-space" $size="xl">
          Spacing &amp; radius
        </Heading>
        <Stack $gap={3}>
          {Object.entries(tokens.space)
            .filter(([k]) => k !== "0")
            .map(([k, v]) => (
              <Row key={k}>
                <code>
                  space.{k} · {v}
                </code>
                <SpaceBar $w={v} />
              </Row>
            ))}
        </Stack>
        <Stack $direction="row" $gap={4} $wrap>
          {Object.entries(tokens.radius).map(([k, v]) => (
            <Stack key={k} $gap={2} $align="center">
              <div
                style={{
                  width: "4rem",
                  height: "4rem",
                  borderRadius: v,
                  border: `1px solid ${tokens.color.textMuted}`,
                }}
              />
              <code style={{ fontSize: "0.75rem" }}>{k}</code>
            </Stack>
          ))}
        </Stack>
      </Section>

      <Section aria-labelledby="ds-components">
        <Heading as="h2" id="ds-components" $size="xl">
          Components
        </Heading>
        <Stack $gap={6}>
          <Stack $gap={3}>
            <Eyebrow>Button</Eyebrow>
            <Stack $direction="row" $gap={3} $wrap $align="center">
              <Button $variant="solid">Solid</Button>
              <Button>Outline</Button>
              <Button $variant="ghost">Ghost</Button>
              <Button $size="sm">Small</Button>
              <Button disabled>Disabled</Button>
            </Stack>
          </Stack>
          <Stack $gap={3}>
            <Eyebrow>Icon button</Eyebrow>
            <Stack $direction="row" $gap={3}>
              <IconButton
                aria-label="Toggle sample favourite"
                aria-pressed={saved}
                $tone={saved ? "accent" : undefined}
                onClick={() => setSaved((s) => !s)}
              >
                {saved ? <BsBookmarkHeartFill /> : <BsBookmarkHeart />}
              </IconButton>
            </Stack>
          </Stack>
          <Stack $gap={3}>
            <Eyebrow>Accent word</Eyebrow>
            <Heading as="p" $size="2xl">
              <AccentWord accent={[1, 5]}>ATTIC</AccentWord>
            </Heading>
          </Stack>
          <Stack $gap={3} style={{ maxWidth: "36rem" }}>
            <Eyebrow>Search field</Eyebrow>
            <SearchField value={query} onChange={setQuery} onSubmit={() => {}} placeholder="Library is all yours..." />
          </Stack>
          <Stack $gap={3}>
            <Eyebrow>Card</Eyebrow>
            <Card style={{ maxWidth: "24rem" }}>
              <Heading as="p" $size="lg">
                A plain card
              </Heading>
              <Text $tone="muted" $size="sm">
                Outlined surface with a soft lift on hover.
              </Text>
            </Card>
          </Stack>
          <Stack $gap={3} style={{ maxWidth: "36rem" }}>
            <Eyebrow>Book card (pattern)</Eyebrow>
            <BookCard book={sampleBook} onPreview={() => {}} />
          </Stack>
          <Stack $gap={3} style={{ maxWidth: "36rem" }}>
            <Eyebrow>Skeleton</Eyebrow>
            <Skeleton $h="1.5rem" $w="60%" />
            <Skeleton />
            <Skeleton $w="80%" />
          </Stack>
          <Stack $gap={3}>
            <Eyebrow>Empty state</Eyebrow>
            <Card>
              <EmptyState title="Your attic shelf is empty" illustration={illustrations.readingFavourites}>
                Illustration, one line of copy and an optional action.
              </EmptyState>
            </Card>
          </Stack>
        </Stack>
      </Section>
    </PageShell>
  );
};

export default DesignSystem;
