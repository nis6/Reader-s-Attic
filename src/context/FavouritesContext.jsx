import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "readers-attic:favourites";
const FavouritesContext = createContext(null);

function readStored() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

/** Favourites are saved in localStorage, so they survive a refresh. */
export function FavouritesProvider({ children }) {
  const [favourites, setFavourites] = useState(readStored);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favourites));
  }, [favourites]);

  // Keep several open tabs in sync.
  useEffect(() => {
    const onStorage = (e) => e.key === STORAGE_KEY && setFavourites(readStored());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const isFavourite = useCallback((id) => favourites.some((b) => b.id === id), [favourites]);
  const toggleFavourite = useCallback(
    (book) =>
      setFavourites((list) =>
        list.some((b) => b.id === book.id) ? list.filter((b) => b.id !== book.id) : [book, ...list],
      ),
    [],
  );

  const value = useMemo(
    () => ({ favourites, isFavourite, toggleFavourite }),
    [favourites, isFavourite, toggleFavourite],
  );
  return <FavouritesContext.Provider value={value}>{children}</FavouritesContext.Provider>;
}

export function useFavourites() {
  const ctx = useContext(FavouritesContext);
  if (!ctx) throw new Error("useFavourites must be used inside <FavouritesProvider>");
  return ctx;
}
