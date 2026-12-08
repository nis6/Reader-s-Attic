import React, { useEffect, useId, useState } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import PageShell from "../components/PageShell";
import Spine from "../components/Spine";
import { Button, Card, Eyebrow, Heading, Stack, Text, media } from "../design-system";
import { mapLimit, readShelfPhoto } from "../lib/attic";
import { findBook } from "../lib/googleBooks";
import { useShelf } from "../context/ShelfContext";

const Modes = styled.div`
  display: inline-grid;
  align-self: flex-start;
  grid-template-columns: 1fr 1fr;
  padding: ${({ theme }) => theme.space[1]};
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: ${({ theme }) => theme.radius.pill};
  button {
    padding: ${({ theme }) => `${theme.space[2]} ${theme.space[5]}`};
    border-radius: ${({ theme }) => theme.radius.pill};
    font-family: ${({ theme }) => theme.font.display};
    color: ${({ theme }) => theme.color.textSubtle};
    transition:
      background ${({ theme }) => theme.motion.base},
      color ${({ theme }) => theme.motion.base};
  }
  button[aria-selected="true"] {
    background: ${({ theme }) => theme.color.text};
    color: ${({ theme }) => theme.color.textOnLight};
  }
`;

const Drop = styled.label`
  display: grid;
  place-items: center;
  gap: ${({ theme }) => theme.space[3]};
  min-height: 16rem;
  padding: ${({ theme }) => theme.space[6]};
  text-align: center;
  border: 1.5px dashed ${({ theme, $over }) => ($over ? theme.color.accent.marigold : theme.color.textMuted)};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ $over }) => ($over ? "rgba(236, 164, 0, 0.06)" : "transparent")};
  cursor: pointer;
  transition:
    border-color ${({ theme }) => theme.motion.base},
    background ${({ theme }) => theme.motion.base};
  &:has(input:focus-visible) {
    box-shadow: ${({ theme }) => theme.shadow.focus};
  }
  input {
    position: absolute;
    opacity: 0;
    width: 1px;
    height: 1px;
  }
  img {
    max-height: 22rem;
    border-radius: ${({ theme }) => theme.radius.md};
  }
`;

const Titles = styled.textarea`
  width: 100%;
  min-height: 14rem;
  font: inherit;
  line-height: ${({ theme }) => theme.lineHeight.relaxed};
  color: ${({ theme }) => theme.color.text};
  background: ${({ theme }) => theme.color.surface};
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: ${({ theme }) => theme.radius.lg};
  padding: ${({ theme }) => theme.space[5]};
  resize: vertical;
  &::placeholder {
    color: ${({ theme }) => theme.color.textMuted};
  }
`;

const Review = styled.ul`
  list-style: none;
  display: grid;
  gap: ${({ theme }) => theme.space[3]};
  ${media.lg} {
    grid-template-columns: 1fr 1fr;
  }
`;

const Row = styled.label`
  display: grid;
  grid-template-columns: auto auto 1fr;
  align-items: center;
  gap: ${({ theme }) => theme.space[4]};
  padding: ${({ theme }) => `${theme.space[3]} ${theme.space[4]}`};
  border: 1px solid ${({ theme, $on }) => ($on ? theme.color.textMuted : theme.color.border)};
  border-radius: ${({ theme }) => theme.radius.md};
  opacity: ${({ $missing }) => ($missing ? 0.55 : 1)};
  cursor: ${({ $missing }) => ($missing ? "default" : "pointer")};
  input {
    width: 1.15rem;
    height: 1.15rem;
    accent-color: ${({ theme }) => theme.color.accent.marigold};
  }
  svg {
    height: 4.5rem;
    width: auto;
  }
`;

/** "Title by Author" or "Title - Author" per line. Author is optional. */
function parseLines(text) {
  return text
    .split("\n")
    .map((l) => l.replace(/^[-*•\d.)\s]+/, "").trim())
    .filter(Boolean)
    .slice(0, 60)
    .map((line) => {
      const [title, author = ""] = line.split(/\s+(?:by|—|–|-)\s+/i);
      return { title: title.trim(), author: author.trim(), confidence: "high" };
    });
}

const Import = () => {
  const uid = useId();
  const navigate = useNavigate();
  const { importOwned } = useShelf();
  const [mode, setMode] = useState("photo");
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [over, setOver] = useState(false);
  const [state, setState] = useState({ status: "idle" });
  const [chosen, setChosen] = useState({});

  useEffect(() => {
    if (!file) return undefined;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pickFile = (f) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setState({ status: "error", message: "That file isn't a photo. Try a JPEG or PNG." });
      return;
    }
    setFile(f);
    setState({ status: "idle" });
  };

  const match = async (candidates, note) => {
    setState({ status: "matching", total: candidates.length, note });
    const rows = await mapLimit(candidates, 4, async (c) => ({
      ...c,
      book: await findBook(c.title, c.author).catch(() => null),
    }));
    // Pre-tick what we are sure about; let the reader decide the rest.
    setChosen(Object.fromEntries(rows.map((r, i) => [i, Boolean(r.book) && r.confidence !== "low"])));
    setState({ status: "review", rows, note });
  };

  const readPhoto = async () => {
    setState({ status: "reading" });
    try {
      const res = await readShelfPhoto(file);
      if (res.unavailable) {
        setState({
          status: "error",
          message: "Photo reading needs the AI librarian, who is off duty right now. Type your titles instead.",
          switchToText: true,
        });
        return;
      }
      if (!res.books.length) {
        setState({ status: "error", message: res.note || "I couldn't read any titles in that photo." });
        return;
      }
      await match(res.books, res.note);
    } catch (error) {
      setState({ status: "error", message: error.message });
    }
  };

  const selected = state.rows?.filter((r, i) => chosen[i] && r.book) ?? [];
  const busy = state.status === "reading" || state.status === "matching";

  return (
    <PageShell>
      <Stack $gap={7}>
        <Stack $gap={3}>
          <Eyebrow>Bring your bookshelf home</Eyebrow>
          <Heading as="h1" $size="3xl" $weight="light">
            Add the books you own
          </Heading>
          <Text $tone="muted" style={{ maxWidth: "40rem" }}>
            Take a photo of your bookshelf, or type the titles. The attic finds each book and gives it a spine on your
            shelf with a little bookplate, so you can see your real library at a glance.
          </Text>
        </Stack>

        {state.status !== "review" && (
          <Stack $gap={5}>
            <Modes role="tablist" aria-label="How do you want to add books?">
              <button type="button" role="tab" aria-selected={mode === "photo"} onClick={() => setMode("photo")}>
                Photo
              </button>
              <button type="button" role="tab" aria-selected={mode === "text"} onClick={() => setMode("text")}>
                Type titles
              </button>
            </Modes>

            {mode === "photo" ? (
              <Stack $gap={4}>
                <Drop
                  $over={over}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setOver(true);
                  }}
                  onDragLeave={() => setOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setOver(false);
                    pickFile(e.dataTransfer.files?.[0]);
                  }}
                >
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => pickFile(e.target.files?.[0])}
                    aria-describedby={`${uid}-tip`}
                  />
                  {preview ? (
                    <img src={preview} alt="Your bookshelf, ready to be read" />
                  ) : (
                    <Stack $gap={2} $align="center">
                      <Heading as="p" $size="lg">
                        Drop a photo of your shelf here
                      </Heading>
                      <Text $tone="muted" $size="sm">
                        or tap to choose one. On a phone, this opens the camera.
                      </Text>
                    </Stack>
                  )}
                </Drop>
                <Text id={`${uid}-tip`} $size="sm" $tone="muted">
                  Tip: shoot straight on, in good light, one shelf at a time. Your photo is read once by an AI vision
                  model and never stored.
                </Text>
                <div>
                  <Button $variant="solid" disabled={!file || busy} onClick={readPhoto}>
                    {state.status === "reading" ? "Reading the spines…" : "Read my shelf"}
                  </Button>
                </div>
              </Stack>
            ) : (
              <Stack $gap={4}>
                <label htmlFor={`${uid}-titles`} className="visually-hidden">
                  Book titles, one per line
                </label>
                <Titles
                  id={`${uid}-titles`}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={
                    "One book per line, author optional:\nCirce by Madeline Miller\nThe Remains of the Day\nPachinko - Min Jin Lee"
                  }
                />
                <div>
                  <Button $variant="solid" disabled={!text.trim() || busy} onClick={() => match(parseLines(text))}>
                    Find these books
                  </Button>
                </div>
              </Stack>
            )}

            <div aria-live="polite">
              {state.status === "matching" && <Text $tone="muted">Looking up {state.total} books in the library…</Text>}
              {state.status === "error" && (
                <Card>
                  <Stack $gap={3} $align="flex-start">
                    <Text>{state.message}</Text>
                    {state.switchToText && (
                      <Button $size="sm" onClick={() => setMode("text")}>
                        Type titles instead
                      </Button>
                    )}
                  </Stack>
                </Card>
              )}
            </div>
          </Stack>
        )}

        {state.status === "review" && (
          <Stack $gap={5}>
            <Stack $gap={2}>
              <Heading as="h2" $size="xl">
                Found {state.rows.filter((r) => r.book).length} of {state.rows.length} books
              </Heading>
              <Text $tone="muted">
                {state.note ? `${state.note} ` : ""}Untick anything that looks wrong, then add the rest to your shelf.
              </Text>
            </Stack>
            <Review>
              {state.rows.map((r, i) => (
                <li key={`${r.title}-${i}`}>
                  <Row $on={chosen[i]} $missing={!r.book}>
                    <input
                      type="checkbox"
                      checked={Boolean(chosen[i])}
                      disabled={!r.book}
                      onChange={(e) => setChosen((c) => ({ ...c, [i]: e.target.checked }))}
                    />
                    {r.book ? <Spine book={r.book} owned /> : <span style={{ width: 26 }} />}
                    <Stack $gap={1}>
                      <Text>{r.book?.title ?? r.title}</Text>
                      <Text $size="sm" $tone="muted">
                        {r.book
                          ? [r.book.authors?.join(", "), r.book.year].filter(Boolean).join(" · ")
                          : "Not found in Google Books"}
                        {r.confidence === "low" && r.book ? " · unsure read, please check" : ""}
                      </Text>
                    </Stack>
                  </Row>
                </li>
              ))}
            </Review>
            <Stack $direction="row" $gap={3} $wrap>
              <Button
                $variant="solid"
                disabled={selected.length === 0}
                onClick={() => {
                  importOwned(selected.map((r) => r.book));
                  navigate("/shelf");
                }}
              >
                Add {selected.length} {selected.length === 1 ? "book" : "books"} to my shelf
              </Button>
              <Button $variant="ghost" onClick={() => setState({ status: "idle" })}>
                Start over
              </Button>
            </Stack>
          </Stack>
        )}
      </Stack>
    </PageShell>
  );
};

export default Import;
