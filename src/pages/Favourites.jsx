import React from "react";
import { Link } from "react-router-dom";
import PageShell from "../components/PageShell";
import BookGrid from "../components/BookGrid";
import { AccentWord, Button, EmptyState, Heading, Stack, Text } from "../design-system";
import { illustrations } from "../assets";
import { useFavourites } from "../context/FavouritesContext";

const Favourites = () => {
  const { favourites } = useFavourites();
  return (
    <PageShell>
      <Stack $gap={6}>
        <Stack $align="center" $gap={2} style={{ textAlign: "center" }}>
          <Heading as="h1" $size="3xl" $weight="light">
            <AccentWord accent={[3, 6]}>Favourites</AccentWord>
          </Heading>
          {favourites.length > 0 && (
            <Text $tone="muted">
              {favourites.length} {favourites.length === 1 ? "book" : "books"} saved on this device
            </Text>
          )}
        </Stack>
        {favourites.length === 0 ? (
          <EmptyState
            title="Your attic shelf is empty"
            illustration={illustrations.readingFavourites}
            action={
              <Button as={Link} to="/search" $variant="solid">
                Find a book
              </Button>
            }
          >
            Tap the bookmark on any book to keep it here.
          </EmptyState>
        ) : (
          <BookGrid books={favourites} />
        )}
      </Stack>
    </PageShell>
  );
};

export default Favourites;
