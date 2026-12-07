import React, { useState } from "react";
import styled from "styled-components";
import { Card, Skeleton, Stack, media } from "../design-system";
import BookCard from "./BookCard";
import PreviewModal from "./PreviewModal";

export const Grid = styled.ul`
  list-style: none;
  display: grid;
  gap: ${({ theme }) => theme.space[5]};
  grid-template-columns: 1fr;
  ${media.lg} {
    grid-template-columns: 1fr 1fr;
  }
  > li {
    min-width: 0;
  }
`;

/** List of book cards with one shared preview modal. */
const BookGrid = ({ books }) => {
  const [previewBook, setPreviewBook] = useState(null);
  return (
    <>
      <Grid>
        {books.map((book) => (
          <li key={book.id}>
            <BookCard book={book} onPreview={setPreviewBook} />
          </li>
        ))}
      </Grid>
      <PreviewModal book={previewBook} onClose={() => setPreviewBook(null)} />
    </>
  );
};

export const BookGridSkeleton = ({ count = 4 }) => (
  <Grid aria-busy="true" aria-label="Loading books">
    {Array.from({ length: count }, (_, i) => (
      <li key={i}>
        <Card style={{ display: "grid", gridTemplateColumns: "8rem 1fr", gap: "1.5rem" }}>
          <Skeleton $h="12rem" />
          <Stack $gap={3}>
            <Skeleton $h="1.6rem" $w="70%" />
            <Skeleton $w="40%" />
            <Skeleton $h="4rem" />
            <Skeleton $h="2rem" $w="6rem" $radius="pill" />
          </Stack>
        </Card>
      </li>
    ))}
  </Grid>
);

export default BookGrid;
