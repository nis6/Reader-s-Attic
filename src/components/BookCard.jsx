import React from "react";
import styled from "styled-components";
import { BsBookmarkHeart, BsBookmarkHeartFill } from "react-icons/bs";
import { Button, Card, Heading, IconButton, Stack, Text, media } from "../design-system";
import { useShelf } from "../context/ShelfContext";

const Layout = styled(Card)`
  display: grid;
  grid-template-columns: 5rem 1fr;
  grid-template-areas: "cover info" "desc desc" "actions actions";
  gap: ${({ theme }) => `${theme.space[3]} ${theme.space[4]}`};
  align-items: start;
  height: 100%;
  ${media.sm} {
    grid-template-columns: 8rem 1fr;
    grid-template-rows: auto auto 1fr;
    grid-template-areas: "cover info" "cover desc" "cover actions";
    column-gap: ${({ theme }) => theme.space[5]};
  }
`;

const Area = styled.div`
  grid-area: ${({ $area }) => $area};
  min-width: 0;
`;

const Cover = styled.div`
  grid-area: cover;
  aspect-ratio: 2 / 3;
  border-radius: ${({ theme }) => theme.radius.sm};
  overflow: hidden;
  box-shadow: ${({ theme }) => theme.shadow.cover};
  background: ${({ theme }) => theme.color.surfaceRaised};
  display: grid;
  place-items: center;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const CoverFallback = styled.span`
  padding: ${({ theme }) => theme.space[2]};
  font-family: ${({ theme }) => theme.font.display};
  font-size: ${({ theme }) => theme.fontSize.sm};
  text-align: center;
  color: ${({ theme }) => theme.color.textMuted};
`;

const Bookmark = styled(IconButton)`
  position: absolute;
  top: ${({ theme }) => theme.space[2]};
  right: ${({ theme }) => theme.space[2]};
`;

const Meta = styled(Text)`
  font-size: ${({ theme }) => theme.fontSize.sm};
`;

const BookCard = ({ book, onPreview }) => {
  const { getEntry, toggleBook } = useShelf();
  const saved = Boolean(getEntry(book.id));
  const meta = [book.year, book.pageCount && `${book.pageCount} pages`].filter(Boolean).join(" · ");

  return (
    <Layout>
      <Cover>
        {book.cover ? (
          <img src={book.cover} alt={`Cover of ${book.title}`} loading="lazy" />
        ) : (
          <CoverFallback>{book.title}</CoverFallback>
        )}
      </Cover>
      <Area $area="info" style={{ paddingRight: "2.5rem" }}>
        <Stack $gap={1}>
          <Heading as="h3" $size="lg">
            {book.title}
          </Heading>
          {book.authors.length > 0 && <Text $tone="subtle">by {book.authors.join(", ")}</Text>}
          {meta && <Meta $tone="muted">{meta}</Meta>}
        </Stack>
      </Area>
      {book.description && (
        <Area $area="desc">
          <Text $tone="muted" $size="sm" $clamp={3}>
            {book.description}
          </Text>
        </Area>
      )}
      <Area $area="actions" style={{ alignSelf: "end" }}>
        <Stack $direction="row" $gap={3} $wrap $align="center">
          <Button
            $size="sm"
            onClick={() => onPreview(book)}
            disabled={!book.canPreview}
            title={book.canPreview ? undefined : "No preview for this edition"}
          >
            Preview
          </Button>
          {book.infoLink && (
            <Button as="a" $variant="ghost" $size="sm" href={book.infoLink} target="_blank" rel="noreferrer">
              More info
            </Button>
          )}
        </Stack>
      </Area>
      <Bookmark
        $tone={saved ? "accent" : undefined}
        aria-pressed={saved}
        aria-label={saved ? `Take ${book.title} off your shelf` : `Add ${book.title} to your shelf`}
        title={saved ? "On your shelf" : "Add to shelf"}
        onClick={() => toggleBook(book)}
      >
        {saved ? <BsBookmarkHeartFill /> : <BsBookmarkHeart />}
      </Bookmark>
    </Layout>
  );
};

export default BookCard;
