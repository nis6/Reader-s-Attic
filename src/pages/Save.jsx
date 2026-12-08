import React, { useEffect, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import { Link, useSearchParams } from "react-router-dom";
import Clipping from "../components/Clipping";
import Spine from "../components/Spine";
import { Button, Heading, Stack, Text } from "../design-system";
import { illustrations } from "../assets";
import { useAuth } from "../context/AuthContext";
import { useClippings } from "../context/ClippingsContext";
import { useShelf } from "../context/ShelfContext";
import { unfurl } from "../lib/attic";
import { findBook } from "../lib/googleBooks";

/**
 * /save — the landing spot for the Chrome extension (and the bookmarklet).
 * It opens in a small window, saves in one go, shows what was saved, and closes itself.
 *
 *   ?kind=article&url=…&title=…&thought=…
 *   ?kind=quote&url=…&title=…&text=<selected passage>&thought=…
 *   ?kind=book&text=<book title, e.g. selected on a page>
 *   &from=extension  → closes automatically after saving
 */

const drop = keyframes`
  from { opacity: 0; transform: translateY(-24px) rotate(-3deg); }
  to { opacity: 1; transform: none; }
`;

const Frame = styled.main`
  min-height: 100vh;
  display: grid;
  align-content: start;
  gap: ${({ theme }) => theme.space[5]};
  padding: ${({ theme }) => theme.space[5]};
  max-width: 28rem;
  margin-inline: auto;
`;

const Preview = styled.div`
  padding-top: ${({ theme }) => theme.space[3]};
  animation: ${drop} ${({ theme }) => theme.motion.slower} ${({ theme }) => theme.motion.spring} both;
`;

const Bar = styled.div`
  height: 3px;
  border-radius: 2px;
  background: ${({ theme }) => theme.color.border};
  overflow: hidden;
  &::after {
    content: "";
    display: block;
    height: 100%;
    background: ${({ theme }) => theme.color.accent.marigold};
    animation: shrink ${({ $ms }) => $ms}ms linear forwards;
  }
  @keyframes shrink {
    from {
      width: 100%;
    }
    to {
      width: 0;
    }
  }
`;

const host = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

const AUTO_CLOSE_MS = 2600;

const Save = () => {
  const [params] = useSearchParams();
  const kind = params.get("kind") ?? "article";
  const url = params.get("url") ?? "";
  const title = params.get("title") ?? "";
  const text = (params.get("text") ?? "").trim().slice(0, 1200);
  const thought = (params.get("thought") ?? "").slice(0, 600);
  const fromExtension = params.get("from") === "extension";

  const { status: authStatus, signIn, error: authError } = useAuth();
  const { pin, remove, whenSynced: clipsSynced, syncStatus: clipMode } = useClippings();
  const { addBook, removeBook, getEntry, whenSynced: shelfSynced, syncStatus: shelfMode } = useShelf();

  const [state, setState] = useState({ step: "waiting" });
  const [closing, setClosing] = useState(false);
  const started = useRef(false);

  // Wait until both stores are writing to the right place (device or cloud) before saving.
  const expected = authStatus === "signed-in" ? "cloud" : authStatus === "local" ? "local" : null;
  const ready = Boolean(expected) && clipMode === expected && shelfMode === expected;

  useEffect(() => {
    if (!ready || started.current) return;
    started.current = true;
    (async () => {
      setState({ step: "saving" });
      try {
        if (kind === "book") {
          const query = text || title;
          if (!query) throw new Error("Select a book title on the page first.");
          const book = await findBook(query);
          if (!book) throw new Error(`Couldn't find a book called “${query.slice(0, 60)}”.`);
          const already = Boolean(getEntry(book.id));
          addBook(book, "want");
          await shelfSynced();
          setState({ step: "done", kind, book, already });
        } else {
          if (!url) throw new Error("Nothing to save: the page address is missing.");
          const meta = kind === "article" ? await unfurl(url) : null;
          const clip = {
            kind: kind === "quote" ? "quote" : "article",
            url: meta?.url ?? url,
            title: meta?.title || title,
            site: meta?.site || host(url),
            author: meta?.author ?? "",
            description: meta?.description ?? "",
            image: meta?.image ?? "",
            thought,
            quote: kind === "quote" ? text : "",
          };
          const id = pin(clip);
          await clipsSynced();
          setState({ step: "done", kind, clip: { ...clip, id } });
        }
      } catch (error) {
        setState({ step: "error", message: error.message });
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // From the extension, close by itself; any click or key press keeps it open.
  useEffect(() => {
    if (!fromExtension || state.step !== "done") return undefined;
    setClosing(true);
    const t = setTimeout(() => window.close(), AUTO_CLOSE_MS);
    const stay = () => {
      clearTimeout(t);
      setClosing(false);
    };
    window.addEventListener("pointerdown", stay, { once: true });
    window.addEventListener("keydown", stay, { once: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener("pointerdown", stay);
      window.removeEventListener("keydown", stay);
    };
  }, [fromExtension, state.step]);

  const undo = () => {
    if (state.book && !state.already) removeBook(state.book.id);
    if (state.clip) remove(state.clip.id);
    setState({ step: "undone" });
  };

  return (
    <Frame aria-live="polite">
      <Stack $direction="row" $justify="space-between" $align="center">
        <Link to="/" aria-label="Reader's Attic home" target={fromExtension ? "_blank" : undefined}>
          <img src={illustrations.logo} alt="" style={{ width: "5.5rem" }} />
        </Link>
      </Stack>

      {authStatus === "loading" && <Text $tone="muted">Opening your attic…</Text>}

      {authStatus === "signed-out" && (
        <Stack $gap={4}>
          <Heading as="h1" $size="xl">
            Sign in once to start saving
          </Heading>
          <Text $tone="muted">
            Your shelf and clippings follow you to every device. After this, saving is one click.
          </Text>
          <div>
            <Button $variant="solid" onClick={signIn}>
              Continue with Google
            </Button>
          </div>
          {authError && <Text $size="sm">{authError}</Text>}
        </Stack>
      )}

      {state.step === "saving" && (
        <Text $tone="muted">{kind === "book" ? "Finding the book…" : "Pinning it to your wall…"}</Text>
      )}

      {state.step === "done" && (
        <Stack $gap={4}>
          <Heading as="h1" $size="xl">
            {state.kind === "book"
              ? state.already
                ? "Already on your shelf"
                : "Added to your shelf"
              : state.kind === "quote"
                ? "Quote saved"
                : "Article saved"}
          </Heading>
          <Preview>
            {state.book ? (
              <Stack $direction="row" $gap={4} $align="flex-end">
                <Spine book={state.book} status="want" />
                <Stack $gap={1}>
                  <Text>{state.book.title}</Text>
                  <Text $size="sm" $tone="muted">
                    {state.book.authors?.join(", ")}
                  </Text>
                </Stack>
              </Stack>
            ) : (
              <Clipping clip={state.clip} />
            )}
          </Preview>
          {closing && <Bar $ms={AUTO_CLOSE_MS} aria-hidden="true" />}
          <Stack $direction="row" $gap={3} $wrap>
            <Button
              as={Link}
              to={state.kind === "book" ? "/shelf" : "/clippings"}
              target={fromExtension ? "_blank" : undefined}
              $size="sm"
            >
              Open my {state.kind === "book" ? "shelf" : "wall"}
            </Button>
            {!(state.kind === "book" && state.already) && (
              <Button $size="sm" $variant="ghost" onClick={undo}>
                Undo
              </Button>
            )}
          </Stack>
        </Stack>
      )}

      {state.step === "undone" && <Text>Removed. Nothing was saved.</Text>}

      {state.step === "error" && (
        <Stack $gap={3}>
          <Heading as="h1" $size="xl">
            Couldn&apos;t save that
          </Heading>
          <Text $tone="muted">{state.message}</Text>
        </Stack>
      )}
    </Frame>
  );
};

export default Save;
