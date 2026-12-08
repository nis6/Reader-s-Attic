import React, { useEffect, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import { Link, useSearchParams } from "react-router-dom";
import PageShell from "../components/PageShell";
import BookGrid from "../components/BookGrid";
import { Button, Card, EmptyState, Eyebrow, Heading, SearchField, Stack, Text, media } from "../design-system";
import { illustrations } from "../assets";
import { askAttic, mapLimit } from "../lib/attic";
import { findBook, searchBooks } from "../lib/googleBooks";
import { useShelf } from "../context/ShelfContext";
import { spineFor } from "../lib/spine";

const moods = [
  "A rainy Sunday, slow and tender",
  "I finished Piranesi and miss it already",
  "Short and funny, for a long flight",
  "Hopeful books about starting over",
  "Feels like a warm attic at night",
];

const Picks = styled.ol`
  list-style: none;
  display: grid;
  gap: ${({ theme }) => theme.space[5]};
  ${media.md} {
    grid-template-columns: 1fr 1fr;
  }
  ${media.xl} {
    grid-template-columns: 1fr 1fr 1fr;
  }
`;

const enter = keyframes`from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; }`;

const Pick = styled(Card)`
  display: grid;
  grid-template-columns: 5.5rem 1fr;
  gap: ${({ theme }) => theme.space[4]};
  height: 100%;
  animation: ${enter} ${({ theme }) => theme.motion.slower} ${({ theme }) => theme.motion.ease} both;
  animation-delay: ${({ $i }) => $i * 90}ms;
`;

const Cover = styled.div`
  aspect-ratio: 2 / 3;
  border-radius: ${({ theme }) => theme.radius.sm};
  overflow: hidden;
  box-shadow: ${({ theme }) => theme.shadow.cover};
  background: ${({ $ink }) => $ink};
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const Why = styled.blockquote`
  font-size: ${({ theme }) => theme.fontSize.sm};
  line-height: ${({ theme }) => theme.lineHeight.normal};
  color: ${({ theme }) => theme.color.textSubtle};
  border-left: 2px solid ${({ theme }) => theme.color.accent.marigold};
  padding-left: ${({ theme }) => theme.space[3]};
`;

const bob = keyframes`0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); }`;
const Thinking = styled.div`
  display: flex;
  justify-content: center;
  align-items: flex-end;
  gap: 4px;
  height: 7rem;
  span {
    width: 1.4rem;
    border-radius: 2px;
    animation: ${bob} 1.2s ${({ theme }) => theme.motion.ease} infinite;
  }
`;

/** A little row of spines bobbing while the AI thinks: the loading state is on-brand, not a spinner. */
const LibrarianThinking = () => (
  <Stack $align="center" $gap={4} role="status">
    <Thinking aria-hidden="true">
      {["#DB5461", "#0B7A75", "#ECA400", "#EAE1CD", "#2F2E41"].map((c, i) => (
        <span key={c} style={{ background: c, height: `${4 + (i % 3)}rem`, animationDelay: `${i * 120}ms` }} />
      ))}
    </Thinking>
    <Text $tone="muted">The librarian is pulling books off the shelves…</Text>
  </Stack>
);

const PickCard = ({ pick, i }) => {
  const { getEntry, toggleBook } = useShelf();
  const book = pick.book;
  const saved = book && Boolean(getEntry(book.id));
  const ink = spineFor(book ?? { id: pick.title, title: pick.title }).ink;
  return (
    <li>
      <Pick $i={i}>
        <Cover $ink={ink}>{book?.cover && <img src={book.cover} alt="" loading="lazy" />}</Cover>
        <Stack $gap={3}>
          <Stack $gap={1}>
            <Heading as="h3" $size="lg">
              {pick.title}
            </Heading>
            <Text $tone="muted" $size="sm">
              {pick.author}
            </Text>
          </Stack>
          <Why>{pick.why}</Why>
          <Stack $direction="row" $gap={2} $wrap style={{ marginTop: "auto" }}>
            {book ? (
              <Button
                $size="sm"
                $variant={saved ? "solid" : "outline"}
                aria-pressed={saved}
                onClick={() => toggleBook(book)}
              >
                {saved ? "On your shelf ✓" : "Add to shelf"}
              </Button>
            ) : (
              <Button
                as="a"
                $size="sm"
                $variant="ghost"
                href={`https://www.google.com/search?tbm=bks&q=${encodeURIComponent(`${pick.title} ${pick.author}`)}`}
                target="_blank"
                rel="noreferrer"
              >
                Find it ↗
              </Button>
            )}
            {book?.infoLink && (
              <Button as="a" $size="sm" $variant="ghost" href={book.infoLink} target="_blank" rel="noreferrer">
                More info
              </Button>
            )}
          </Stack>
        </Stack>
      </Pick>
    </li>
  );
};

const Ask = () => {
  const [params, setParams] = useSearchParams();
  const mood = params.get("mood") ?? "";
  const [draft, setDraft] = useState(mood);
  const [state, setState] = useState({ status: "idle" });
  const [attempt, setAttempt] = useState(0);
  const resultsRef = useRef(null);

  useEffect(() => setDraft(mood), [mood]);

  useEffect(() => {
    if (!mood) {
      setState({ status: "idle" });
      return undefined;
    }
    const controller = new AbortController();
    const { signal } = controller;
    setState({ status: "thinking" });
    (async () => {
      try {
        const answer = await askAttic(mood, { signal });
        if (answer.unavailable) {
          // No AI configured: fall back to a plain keyword search, and say so honestly.
          const books = await searchBooks(mood, { signal });
          setState({ status: "fallback", books });
          return;
        }
        const picks = await mapLimit(answer.picks, 3, async (p) => ({
          ...p,
          book: await findBook(p.title, p.author, { signal }).catch(() => null),
        }));
        setState({ status: "done", intro: answer.intro, picks });
      } catch (error) {
        if (error.name !== "AbortError") setState({ status: "error", message: error.message });
      }
    })();
    return () => controller.abort();
  }, [mood, attempt]);

  useEffect(() => {
    if (state.status === "done") resultsRef.current?.focus();
  }, [state.status]);

  const run = (m) => setParams(m.trim() ? { mood: m.trim() } : {});

  return (
    <PageShell>
      <Stack $gap={7}>
        <Stack $align="center" $gap={3} style={{ textAlign: "center" }}>
          <Eyebrow>Ask the attic</Eyebrow>
          <Heading as="h1" $size="3xl" $weight="light">
            What do you feel like reading?
          </Heading>
          <Text $tone="muted" style={{ maxWidth: "36rem" }}>
            Describe a mood, a moment, or a book you loved. The attic&apos;s AI librarian picks six books and tells you
            why each one fits.
          </Text>
          <div style={{ width: "min(44rem, 100%)", marginTop: "1rem" }}>
            <SearchField
              value={draft}
              onChange={setDraft}
              onSubmit={run}
              label="Describe the book you're in the mood for"
              placeholder="A cosy mystery for a stormy night…"
            />
          </div>
          <Stack $direction="row" $gap={2} $wrap $justify="center">
            {moods.map((m) => (
              <Button key={m} $size="sm" $variant="ghost" onClick={() => run(m)}>
                {m}
              </Button>
            ))}
          </Stack>
        </Stack>

        <div aria-live="polite">
          {state.status === "idle" && (
            <EmptyState title="Every good book starts with a feeling" illustration={illustrations.ideaReader}>
              Not sure? Try one of the moods above. You can also <Link to="/search">search by title</Link> or{" "}
              <Link to="/import">add the books you already own</Link>.
            </EmptyState>
          )}
          {state.status === "thinking" && <LibrarianThinking />}
          {state.status === "error" && (
            <EmptyState
              title="The librarian dropped the books"
              accent="coral"
              illustration={illustrations.ideaReader}
              action={<Button onClick={() => setAttempt((n) => n + 1)}>Try again</Button>}
            >
              {state.message}
            </EmptyState>
          )}
          {state.status === "fallback" && (
            <Stack $gap={5}>
              <Text $tone="muted" $size="sm">
                The AI librarian is off duty right now, so here is a plain keyword search for your words instead.
              </Text>
              {state.books.length ? (
                <BookGrid books={state.books} />
              ) : (
                <Text>No books matched those words. Try fewer, simpler words.</Text>
              )}
            </Stack>
          )}
          {state.status === "done" && (
            <Stack $gap={5}>
              <Heading as="h2" $size="xl" $weight="light" tabIndex={-1} ref={resultsRef} style={{ outline: "none" }}>
                {state.intro}
              </Heading>
              <Picks>
                {state.picks.map((p, i) => (
                  <PickCard key={`${p.title}-${i}`} pick={p} i={i} />
                ))}
              </Picks>
              <Text $size="sm" $tone="muted">
                Picks by an open-source AI model (gpt-oss, via Groq). It can be wrong about details, so check a book
                before you buy it. Book data from Google Books.
              </Text>
            </Stack>
          )}
        </div>
      </Stack>
    </PageShell>
  );
};

export default Ask;
