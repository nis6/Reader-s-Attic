import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import PageShell from "../components/PageShell";
import BookGrid, { BookGridSkeleton } from "../components/BookGrid";
import { Button, EmptyState, Eyebrow, Heading, SearchField, Stack, Text } from "../design-system";
import { illustrations } from "../assets";
import { useBookSearch } from "../hooks/useBookSearch";

const suggestions = ["A Little Life", "Ursula K. Le Guin", "magical realism", "Tolstoy"];

const Search = () => {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const [draft, setDraft] = useState(query);
  const { status, books, error, retry } = useBookSearch(query);

  useEffect(() => setDraft(query), [query]);
  const run = (q) => setParams(q.trim() ? { q: q.trim() } : {});

  return (
    <PageShell>
      <Stack $align="center" $gap={6}>
        <Stack $align="center" $gap={2} style={{ textAlign: "center" }}>
          <Eyebrow>Search any</Eyebrow>
          <Heading as="h1" $size="3xl" $weight="light">
            Book
          </Heading>
        </Stack>
        <div style={{ width: "min(44rem, 100%)" }}>
          <SearchField
            value={draft}
            onChange={setDraft}
            onSubmit={run}
            placeholder="Library is all yours..."
            label="Search by title, author or topic"
          />
        </div>

        <div style={{ width: "100%" }} aria-live="polite">
          {status === "idle" && (
            <EmptyState
              title="Where shall we start?"
              illustration={illustrations.bookshelf}
              action={
                <Stack $direction="row" $gap={2} $wrap $justify="center">
                  {suggestions.map((s) => (
                    <Button key={s} $size="sm" onClick={() => run(s)}>
                      {s}
                    </Button>
                  ))}
                </Stack>
              }
            >
              Search by title, author or topic. Try one of these:
            </EmptyState>
          )}
          {status === "loading" && <BookGridSkeleton />}
          {status === "error" && (
            <EmptyState
              title="The library door is stuck"
              accent="coral"
              illustration={illustrations.ideaReader}
              action={<Button onClick={retry}>Try again</Button>}
            >
              {error.message}
            </EmptyState>
          )}
          {status === "success" && books.length === 0 && (
            <EmptyState title={`No books found for “${query}”`} accent="coral" illustration={illustrations.ideaReader}>
              Try a shorter title or just the author&apos;s name.
            </EmptyState>
          )}
          {status === "success" && books.length > 0 && (
            <Stack $gap={5}>
              <Text $tone="muted" $size="sm">
                {books.length} results for “{query}”
              </Text>
              <BookGrid books={books} />
            </Stack>
          )}
        </div>
      </Stack>
    </PageShell>
  );
};

export default Search;
