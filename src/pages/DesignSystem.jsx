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
import Spine from "../components/Spine";
import Clipping from "../components/Clipping";
import { PATTERNS, hash } from "../lib/spine";

const Gallery = styled.ul`
  list-style: none;
  display: grid;
  gap: ${({ theme }) => theme.space[4]};
  grid-template-columns: repeat(2, 1fr);
  ${media.md} {
    grid-template-columns: repeat(3, 1fr);
  }
  li {
    display: grid;
    gap: ${({ theme }) => theme.space[2]};
  }
  figure {
    display: grid;
    place-items: center;
    aspect-ratio: 4 / 3;
    overflow: hidden;
    padding: ${({ theme }) => theme.space[4]};
    border: 1px solid ${({ theme }) => theme.color.border};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.color.surface};
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
`;

const Credit = styled.aside`
  display: grid;
  gap: ${({ theme }) => theme.space[2]};
  max-width: 44rem;
  padding: ${({ theme }) => theme.space[5]};
  border-left: 2px solid ${({ theme }) => theme.color.accent.marigold};
  background: ${({ theme }) => theme.color.surface};
  border-radius: ${({ theme }) => `0 ${theme.radius.md} ${theme.radius.md} 0`};
`;

const SpineRow = styled.ul`
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: ${({ theme }) => theme.space[5]};
  li {
    display: grid;
    justify-items: center;
    gap: ${({ theme }) => theme.space[2]};
  }
  code {
    font-size: ${({ theme }) => theme.fontSize.xs};
    color: ${({ theme }) => theme.color.textMuted};
  }
`;

const illustrationList = [
  ["logo", "Logo"],
  ["homeDesktop", "Home scene"],
  ["bookshelf", "Bookshelf"],
  ["ideaReader", "Idea reader"],
  ["readingFavourites", "Reading corner"],
  ["previewWordmark", "Preview wordmark"],
];

/** One sample book per pattern, so the page shows every spine variant the generator can draw. */
const patternGenres = PATTERNS.map((p) => {
  // Find a genre name that hashes to this pattern, so the demo uses the real code path.
  const genres = [
    "Fiction",
    "Poetry",
    "Fantasy",
    "History",
    "Science fiction",
    "Art",
    "Design",
    "Nature",
    "Classics",
    "Writing",
    "Memoir",
    "Travel",
  ];
  return { pattern: p, genre: genres.find((g) => PATTERNS[hash(g) % PATTERNS.length] === p) };
});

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
          The tokens, components, illustrations and generative rules every screen is built from. Tokens live in{" "}
          <code>src/design-system/tokens.js</code>, and components in <code>src/design-system/components</code>.
        </Text>
      </Stack>

      <Section aria-labelledby="ds-art">
        <Heading as="h2" id="ds-art" $size="xl">
          Illustrations &amp; logo
        </Heading>
        <Credit>
          <Eyebrow>Credit</Eyebrow>
          <Text>
            Every illustration in Reader&apos;s Attic, including the logo, was composed by Nisha Chauhan. I started from
            free SVG assets, then modified, restructured and recomposed them into new scenes in this project&apos;s
            palette.
          </Text>
        </Credit>
        <Gallery>
          {illustrationList.map(([key, label]) => (
            <li key={key}>
              <figure>
                <img src={illustrations[key]} alt="" loading="lazy" />
              </figure>
              <Text $size="sm" $tone="muted">
                {label}
              </Text>
            </li>
          ))}
        </Gallery>
      </Section>

      <Section aria-labelledby="ds-spines">
        <Heading as="h2" id="ds-spines" $size="xl">
          Generative spines
        </Heading>
        <Text $tone="muted" style={{ maxWidth: "44rem" }}>
          Every book on a shelf is drawn from its own data, seeded by its id, so it looks the same on every device. Page
          count sets the width, the genre picks the pattern, and the colour comes from the spine ink below. Code lives
          in <code>src/lib/spine.js</code>.
        </Text>
        <SpineRow>
          {patternGenres.map(({ pattern, genre }, i) => (
            <li key={pattern}>
              <Spine
                book={{
                  id: `ds-${pattern}`,
                  title: genre ? `A ${genre} book` : pattern,
                  pageCount: 160 + i * 110,
                  categories: genre ? [genre] : [],
                }}
                status={i === 1 ? "reading" : i === 3 ? "finished" : undefined}
                owned={i === 4}
              />
              <code>{pattern}</code>
            </li>
          ))}
        </SpineRow>
        <Swatches>
          {tokens.color.spine.map((value, i) => (
            <Swatch key={value} $value={value}>
              <Text $size="sm">spine[{i}]</Text>
              <code>{value}</code>
            </Swatch>
          ))}
          {Object.entries(tokens.color.status).map(([name, value]) => (
            <Swatch key={name} $value={value}>
              <Text $size="sm">status.{name}</Text>
              <code>{value}</code>
            </Swatch>
          ))}
        </Swatches>
      </Section>

      <Section aria-labelledby="ds-motion">
        <Heading as="h2" id="ds-motion" $size="xl">
          Motion
        </Heading>
        <Text $tone="muted" style={{ maxWidth: "44rem" }}>
          Calm by default. Things ease in, never bounce, except a spine being pulled off the shelf, which gets a small
          spring. Lists enter with a {tokens.motion.stagger}ms stagger. Every animation is switched off for people who
          ask for reduced motion.
        </Text>
        <Stack $gap={3}>
          {["fast", "base", "slow", "slower"].map((k) => (
            <Row key={k}>
              <code>
                motion.{k} · {tokens.motion[k]}
              </code>
              <SpaceBar $w={`calc(${parseInt(tokens.motion[k], 10)} / 700 * 100%)`} />
            </Row>
          ))}
          <Row>
            <code>motion.ease</code>
            <code>{tokens.motion.ease}</code>
          </Row>
          <Row>
            <code>motion.spring</code>
            <code>{tokens.motion.spring}</code>
          </Row>
        </Stack>
      </Section>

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
          <Stack $gap={3} style={{ maxWidth: "20rem" }}>
            <Eyebrow>Clipping (pattern)</Eyebrow>
            <Text $size="sm" $tone="muted">
              Paper with a seeded tilt, torn edge and pin colour. The quote sits on a ruled index card.
            </Text>
            <div style={{ paddingTop: "0.75rem" }}>
              <Clipping
                clip={{
                  id: "ds-clipping",
                  site: "Example Weekly",
                  title: "A piece that stayed with me",
                  thought: "Your own thought is the point of every clipping.",
                  quote: "A line worth keeping lives here.",
                }}
              />
            </div>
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
