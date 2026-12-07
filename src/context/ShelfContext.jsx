import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/**
 * The shelf is the heart of the app: every book a reader keeps, with a reading status,
 * progress and a private note. It lives in localStorage (local-first, no account needed)
 * and syncs across open tabs.
 *
 * v1 stored a flat list of "favourites". We migrate it once: every old favourite becomes
 * a "want to read" entry, so nobody loses their shelf.
 */

const STORAGE_KEY = "readers-attic:shelf:v2";
const LEGACY_KEY = "readers-attic:favourites";

export const STATUSES = [
  { id: "want", label: "Want to read" },
  { id: "reading", label: "Reading" },
  { id: "finished", label: "Finished" },
];

const ShelfContext = createContext(null);

const now = () => new Date().toISOString();

function toEntry(book, status = "want", extra = {}) {
  return {
    ...book,
    status,
    /** true when the reader owns a physical copy (added through "Import my books") */
    owned: false,
    pagesRead: status === "finished" ? (book.pageCount ?? 0) : 0,
    note: "",
    addedAt: now(),
    startedAt: status === "reading" ? now() : null,
    finishedAt: status === "finished" ? now() : null,
    ...extra,
  };
}

function readStored() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) return saved;
    const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY));
    if (Array.isArray(legacy)) return legacy.map((b) => toEntry(b));
  } catch {
    /* corrupted storage: start fresh rather than crash */
  }
  return [];
}

export function ShelfProvider({ children }) {
  const [shelf, setShelf] = useState(readStored);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(shelf));
    } catch {
      /* storage full or blocked (private mode): the shelf still works for this session */
    }
  }, [shelf]);

  useEffect(() => {
    const onStorage = (e) => e.key === STORAGE_KEY && setShelf(readStored());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const getEntry = useCallback((id) => shelf.find((b) => b.id === id) ?? null, [shelf]);

  const addBook = useCallback(
    (book, status = "want", extra) =>
      setShelf((list) => (list.some((b) => b.id === book.id) ? list : [toEntry(book, status, extra), ...list])),
    [],
  );

  /** Add many books at once, e.g. from a shelf photo. Books already on the shelf are marked as owned. */
  const importOwned = useCallback(
    (books) =>
      setShelf((list) => {
        const ids = new Set(books.map((b) => b.id));
        const updated = list.map((b) => (ids.has(b.id) ? { ...b, owned: true } : b));
        const fresh = books
          .filter((b) => !list.some((e) => e.id === b.id))
          .map((b) => toEntry(b, "want", { owned: true }));
        return [...fresh, ...updated];
      }),
    [],
  );

  const removeBook = useCallback((id) => setShelf((list) => list.filter((b) => b.id !== id)), []);

  const updateBook = useCallback(
    (id, patch) =>
      setShelf((list) =>
        list.map((b) => {
          if (b.id !== id) return b;
          const next = { ...b, ...patch };
          // Status changes carry their own bookkeeping, so the "year on the shelf" stats stay honest.
          if (patch.status && patch.status !== b.status) {
            if (patch.status === "reading" && !b.startedAt) next.startedAt = now();
            if (patch.status === "finished") {
              next.finishedAt = now();
              if (b.pageCount) next.pagesRead = b.pageCount;
            } else {
              next.finishedAt = null;
            }
          }
          if (patch.pagesRead != null && b.pageCount && patch.pagesRead >= b.pageCount && b.status !== "finished") {
            next.status = "finished";
            next.finishedAt = now();
          }
          return next;
        }),
      ),
    [],
  );

  /** Add several ready-made entries at once (used by the sample shelf). Skips books already shelved. */
  const addEntries = useCallback(
    (entries) => setShelf((list) => [...list, ...entries.filter((e) => !list.some((b) => b.id === e.id))]),
    [],
  );

  const toggleBook = useCallback(
    (book) =>
      setShelf((list) =>
        list.some((b) => b.id === book.id) ? list.filter((b) => b.id !== book.id) : [toEntry(book), ...list],
      ),
    [],
  );

  const value = useMemo(
    () => ({ shelf, getEntry, addBook, addEntries, importOwned, removeBook, updateBook, toggleBook }),
    [shelf, getEntry, addBook, addEntries, importOwned, removeBook, updateBook, toggleBook],
  );
  return <ShelfContext.Provider value={value}>{children}</ShelfContext.Provider>;
}

export function useShelf() {
  const ctx = useContext(ShelfContext);
  if (!ctx) throw new Error("useShelf must be used inside <ShelfProvider>");
  return ctx;
}

/** Shelf statistics, derived (never stored) so they can't drift out of sync. */
export function shelfStats(shelf, year = new Date().getFullYear()) {
  const finished = shelf.filter((b) => b.status === "finished");
  const thisYear = finished.filter((b) => b.finishedAt && new Date(b.finishedAt).getFullYear() === year);
  return {
    total: shelf.length,
    reading: shelf.filter((b) => b.status === "reading").length,
    want: shelf.filter((b) => b.status === "want").length,
    finished: finished.length,
    finishedThisYear: thisYear.length,
    owned: shelf.filter((b) => b.owned).length,
    pagesRead: shelf.reduce((sum, b) => sum + (Number(b.pagesRead) || 0), 0),
  };
}
