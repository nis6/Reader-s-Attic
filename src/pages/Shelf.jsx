import React, { useMemo, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import { Link } from "react-router-dom";
import PageShell from "../components/PageShell";
import Spine from "../components/Spine";
import BookDrawer from "../components/BookDrawer";
import PreviewModal from "../components/PreviewModal";
import { AccentWord, Button, EmptyState, Eyebrow, Heading, Stack, Text, media } from "../design-system";
import { illustrations } from "../assets";
import { STATUSES, shelfStats, useShelf } from "../context/ShelfContext";
import { sampleShelf } from "../lib/sampleShelf";

const ROW = 272; // px: tallest spine + ribbon + breathing room. The plank lines are drawn on this rhythm.

const Stats = styled.dl`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: ${({ theme }) => theme.space[4]};
  ${media.md} {
    grid-template-columns: repeat(4, 1fr);
  }
  > div {
    border-left: 1px solid ${({ theme }) => theme.color.border};
    padding-left: ${({ theme }) => theme.space[4]};
  }
  dt {
    font-size: ${({ theme }) => theme.fontSize.sm};
    color: ${({ theme }) => theme.color.textMuted};
  }
  dd {
    font-family: ${({ theme }) => theme.font.display};
    font-size: ${({ theme }) => theme.fontSize["2xl"]};
    font-variant-numeric: tabular-nums;
  }
`;

const Tabs = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[2]};
`;

const Tab = styled.button`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[2]};
  padding: ${({ theme }) => `${theme.space[1]} ${theme.space[4]}`};
  border-radius: ${({ theme }) => theme.radius.pill};
  border: 1px solid ${({ theme, $on }) => ($on ? theme.color.text : theme.color.border)};
  color: ${({ theme, $on }) => ($on ? theme.color.text : theme.color.textSubtle)};
  font-family: ${({ theme }) => theme.font.display};
  font-size: ${({ theme }) => theme.fontSize.sm};
  transition:
    border-color ${({ theme }) => theme.motion.base},
    color ${({ theme }) => theme.motion.base};
  &:hover {
    color: ${({ theme }) => theme.color.text};
  }
  &::before {
    content: "";
    width: 0.5rem;
    height: 0.5rem;
    border-radius: 50%;
    background: ${({ theme, $status }) => ($status ? theme.color.status[$status] : theme.color.text)};
  }
`;

const rise = keyframes`
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: none; }
`;

/** The shelf: spines in a wrapping row, with a plank line drawn under every row. */
const Planks = styled.ul`
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  column-gap: 3px;
  padding-inline: ${({ theme }) => theme.space[3]};
  background-image: repeating-linear-gradient(
    to bottom,
    transparent 0,
    transparent ${ROW - 2}px,
    ${({ theme }) => theme.color.wood} ${ROW - 2}px,
    ${({ theme }) => theme.color.wood} ${ROW - 1}px,
    transparent ${ROW - 1}px,
    transparent ${ROW}px
  );
  > li {
    height: ${ROW}px;
    display: flex;
    align-items: flex-end;
    padding-bottom: 2px;
  }
`;

const SpineButton = styled.button`
  display: block;
  transform-origin: bottom center;
  animation: ${rise} ${({ theme }) => theme.motion.slower} ${({ theme }) => theme.motion.ease} both;
  animation-delay: ${({ $i, theme }) => Math.min($i, 24) * theme.motion.stagger}ms;
  transition: transform ${({ theme }) => theme.motion.slow} ${({ theme }) => theme.motion.spring};
  filter: drop-shadow(3px 0 0 rgba(0, 0, 0, 0.25));
  &:hover,
  &:focus-visible {
    transform: translateY(-14px) rotate(-1.5deg);
  }
  &:focus-visible {
    box-shadow: none;
    outline: 2px solid ${({ theme }) => theme.color.focus};
    outline-offset: 4px;
  }
  @media (prefers-reduced-motion: reduce) {
    &:hover,
    &:focus-visible {
      transform: none;
    }
  }
`;

const Legend = styled.ul`
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[5]};
  font-size: ${({ theme }) => theme.fontSize.sm};
  color: ${({ theme }) => theme.color.textMuted};
`;

const Shelf = () => {
  const { shelf, addEntries } = useShelf();
  const [filter, setFilter] = useState("all");
  const [openId, setOpenId] = useState(null);
  const [previewBook, setPreviewBook] = useState(null);
  const listRef = useRef(null);

  const stats = useMemo(() => shelfStats(shelf), [shelf]);
  const order = { reading: 0, want: 1, finished: 2 };
  const books = useMemo(
    () =>
      shelf
        .filter((b) => filter === "all" || (filter === "owned" ? b.owned : b.status === filter))
        .sort((a, b) => order[a.status] - order[b.status]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [shelf, filter],
  );

  /** Arrow keys walk along the shelf like a real one; Home/End jump to the ends. */
  const onKeyDown = (e) => {
    const buttons = [...(listRef.current?.querySelectorAll("button") ?? [])];
    const i = buttons.indexOf(document.activeElement);
    if (i === -1) return;
    const next = {
      ArrowRight: i + 1,
      ArrowDown: i + 1,
      ArrowLeft: i - 1,
      ArrowUp: i - 1,
      Home: 0,
      End: buttons.length - 1,
    }[e.key];
    if (next == null) return;
    e.preventDefault();
    buttons[Math.max(0, Math.min(buttons.length - 1, next))]?.focus();
  };

  return (
    <PageShell>
      <Stack $gap={7}>
        <Stack $gap={3}>
          <Eyebrow>Your attic</Eyebrow>
          <Heading as="h1" $size="3xl" $weight="light">
            The living <AccentWord accent={[0, 5]}>shelf</AccentWord>
          </Heading>
          <Text $tone="muted" style={{ maxWidth: "40rem" }}>
            Every book you keep gets its own spine, drawn from its data. Thick books are wide, every genre has its own
            pattern, and no two shelves look the same.
          </Text>
        </Stack>

        {shelf.length === 0 ? (
          <EmptyState
            title="Your attic shelf is empty"
            illustration={illustrations.readingFavourites}
            action={
              <Stack $direction="row" $gap={3} $wrap $justify="center">
                <Button as={Link} to="/ask" $variant="solid">
                  Ask the attic for a book
                </Button>
                <Button as={Link} to="/import">
                  Add books I own
                </Button>
                <Button $variant="ghost" onClick={() => addEntries(sampleShelf)}>
                  Show me a sample shelf
                </Button>
              </Stack>
            }
          >
            Photograph your real bookshelf and the attic copies it, or save books from search. Each one lands here as a
            spine.
          </EmptyState>
        ) : (
          <>
            <Stats aria-label="Shelf statistics">
              <div>
                <dt>Finished in {new Date().getFullYear()}</dt>
                <dd>{stats.finishedThisYear}</dd>
              </div>
              <div>
                <dt>Reading now</dt>
                <dd>{stats.reading}</dd>
              </div>
              <div>
                <dt>Up next</dt>
                <dd>{stats.want}</dd>
              </div>
              <div>
                <dt>Pages read</dt>
                <dd>{stats.pagesRead.toLocaleString()}</dd>
              </div>
            </Stats>

            <Stack $gap={5}>
              <Stack $direction="row" $justify="space-between" $align="center" $wrap style={{ gap: "1rem" }}>
                <Tabs role="group" aria-label="Filter the shelf">
                  <Tab $on={filter === "all"} aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
                    All · {shelf.length}
                  </Tab>
                  {STATUSES.map((s) => (
                    <Tab
                      key={s.id}
                      $status={s.id}
                      $on={filter === s.id}
                      aria-pressed={filter === s.id}
                      onClick={() => setFilter(s.id)}
                    >
                      {s.label} · {stats[s.id]}
                    </Tab>
                  ))}
                  <Tab $on={filter === "owned"} aria-pressed={filter === "owned"} onClick={() => setFilter("owned")}>
                    Hard copies · {stats.owned}
                  </Tab>
                </Tabs>
                <Stack $direction="row" $gap={2} $wrap>
                  <Button as={Link} to="/import" $size="sm">
                    Add books I own
                  </Button>
                  <Button as={Link} to="/ask" $size="sm" $variant="ghost">
                    + Find a new one
                  </Button>
                </Stack>
              </Stack>

              {books.length === 0 ? (
                <Text $tone="muted" style={{ paddingBlock: "3rem", textAlign: "center" }}>
                  Nothing here yet. Open a book on the shelf to change its status.
                </Text>
              ) : (
                <Planks ref={listRef} onKeyDown={onKeyDown} aria-label="Books on your shelf">
                  {books.map((b, i) => (
                    <li key={b.id}>
                      <SpineButton
                        $i={i}
                        onClick={() => setOpenId(b.id)}
                        aria-label={`${b.title}${b.authors?.[0] ? ` by ${b.authors[0]}` : ""}. ${
                          STATUSES.find((s) => s.id === b.status)?.label
                        }${b.owned ? ". Hard copy" : ""}. Open details`}
                        title={b.title}
                      >
                        <Spine book={b} status={b.status} />
                      </SpineButton>
                    </li>
                  ))}
                </Planks>
              )}
              <Legend aria-label="How to read the shelf">
                <li>Wider spine = more pages</li>
                <li>Pattern = genre</li>
                <li>Ribbon on top = reading now</li>
                <li>Coral dot = finished</li>
                <li>White bookplate = a hard copy you own</li>
              </Legend>
            </Stack>
          </>
        )}
      </Stack>
      <BookDrawer bookId={openId} onClose={() => setOpenId(null)} onPreview={setPreviewBook} />
      <PreviewModal book={previewBook} onClose={() => setPreviewBook(null)} />
    </PageShell>
  );
};

export default Shelf;
