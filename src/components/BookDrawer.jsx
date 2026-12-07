import React, { useId } from "react";
import styled from "styled-components";
import { Button, Eyebrow, Heading, Modal, Stack, Text } from "../design-system";
import { STATUSES, useShelf } from "../context/ShelfContext";
import Spine from "./Spine";

const Segmented = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  padding: ${({ theme }) => theme.space[1]};
  gap: ${({ theme }) => theme.space[1]};
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: ${({ theme }) => theme.radius.pill};
`;

const Seg = styled.label`
  position: relative;
  text-align: center;
  padding: ${({ theme }) => `${theme.space[2]} ${theme.space[2]}`};
  border-radius: ${({ theme }) => theme.radius.pill};
  font-family: ${({ theme }) => theme.font.display};
  font-size: ${({ theme }) => theme.fontSize.sm};
  cursor: pointer;
  color: ${({ theme, $on }) => ($on ? theme.color.textOnLight : theme.color.textSubtle)};
  background: ${({ theme, $on, $status }) => ($on ? theme.color.status[$status] : "transparent")};
  transition:
    background ${({ theme }) => theme.motion.base},
    color ${({ theme }) => theme.motion.base};
  input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }
  &:has(input:focus-visible) {
    box-shadow: ${({ theme }) => theme.shadow.focus};
  }
`;

const Range = styled.input`
  width: 100%;
  accent-color: ${({ theme }) => theme.color.status.reading};
`;

const Note = styled.textarea`
  width: 100%;
  min-height: 6rem;
  resize: vertical;
  font: inherit;
  color: ${({ theme }) => theme.color.text};
  background: ${({ theme }) => theme.color.surface};
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: ${({ theme }) => theme.radius.md};
  padding: ${({ theme }) => theme.space[3]};
  &::placeholder {
    color: ${({ theme }) => theme.color.textMuted};
  }
`;

const Head = styled.div`
  display: grid;
  grid-template-columns: auto 1fr;
  gap: ${({ theme }) => theme.space[5]};
  align-items: end;
  padding-right: ${({ theme }) => theme.space[6]};
`;

/** Side drawer for one book on the shelf: status, progress, a private note. Changes save instantly. */
const BookDrawer = ({ bookId, onClose, onPreview }) => {
  const { getEntry, updateBook, removeBook } = useShelf();
  const book = bookId ? getEntry(bookId) : null;
  const uid = useId();

  const pct = book?.pageCount ? Math.round((Number(book.pagesRead) / book.pageCount) * 100) : null;

  return (
    <Modal open={Boolean(book)} onClose={onClose} labelledBy={`${uid}-title`} variant="drawer" closeLabel="Close book">
      {book && (
        <Stack $gap={6}>
          <Head>
            <Spine book={book} status={book.status} />
            <Stack $gap={2}>
              <Eyebrow>On your shelf</Eyebrow>
              <Heading as="h2" id={`${uid}-title`} $size="xl">
                {book.title}
              </Heading>
              {book.authors?.length > 0 && <Text $tone="subtle">by {book.authors.join(", ")}</Text>}
            </Stack>
          </Head>

          <fieldset style={{ border: 0 }}>
            <legend className="visually-hidden">Reading status</legend>
            <Segmented>
              {STATUSES.map((s) => (
                <Seg key={s.id} $on={book.status === s.id} $status={s.id}>
                  <input
                    type="radio"
                    name={`${uid}-status`}
                    value={s.id}
                    checked={book.status === s.id}
                    onChange={() => updateBook(book.id, { status: s.id })}
                  />
                  {s.label}
                </Seg>
              ))}
            </Segmented>
          </fieldset>

          {book.pageCount ? (
            <Stack $gap={2}>
              <Stack $direction="row" $justify="space-between">
                <label htmlFor={`${uid}-pages`}>
                  <Text as="span" $size="sm">
                    Progress
                  </Text>
                </label>
                <Text as="span" $size="sm" $tone="muted" aria-live="polite">
                  page {book.pagesRead || 0} of {book.pageCount} · {pct}%
                </Text>
              </Stack>
              <Range
                id={`${uid}-pages`}
                type="range"
                min={0}
                max={book.pageCount}
                value={book.pagesRead || 0}
                aria-valuetext={`Page ${book.pagesRead || 0} of ${book.pageCount}`}
                onChange={(e) => updateBook(book.id, { pagesRead: Number(e.target.value) })}
              />
            </Stack>
          ) : (
            <Text $size="sm" $tone="muted">
              Google doesn&apos;t list a page count for this edition, so progress tracking is off.
            </Text>
          )}

          <label style={{ display: "flex", gap: "0.75rem", alignItems: "center", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={Boolean(book.owned)}
              onChange={(e) => updateBook(book.id, { owned: e.target.checked })}
              style={{ width: "1.1rem", height: "1.1rem", accentColor: "#ECA400" }}
            />
            <Text as="span" $size="sm">
              I own a hard copy
            </Text>
          </label>

          <Stack $gap={2}>
            <label htmlFor={`${uid}-note`}>
              <Text as="span" $size="sm">
                A note to future you
              </Text>
            </label>
            <Note
              id={`${uid}-note`}
              placeholder="Why you saved it, a line you loved, who recommended it…"
              value={book.note || ""}
              maxLength={600}
              onChange={(e) => updateBook(book.id, { note: e.target.value })}
            />
          </Stack>

          <Stack $direction="row" $gap={3} $wrap>
            {book.canPreview && (
              <Button $size="sm" onClick={() => onPreview(book)}>
                Read a preview
              </Button>
            )}
            {book.infoLink && (
              <Button as="a" $size="sm" $variant="ghost" href={book.infoLink} target="_blank" rel="noreferrer">
                Google Books ↗
              </Button>
            )}
            <Button
              $size="sm"
              $variant="ghost"
              style={{ marginLeft: "auto" }}
              onClick={() => {
                removeBook(book.id);
                onClose();
              }}
            >
              Take off shelf
            </Button>
          </Stack>
        </Stack>
      )}
    </Modal>
  );
};

export default BookDrawer;
