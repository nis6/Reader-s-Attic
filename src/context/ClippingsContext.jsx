import React, { createContext, useCallback, useContext, useMemo } from "react";
import { useSyncedList } from "../hooks/useSyncedList";

/**
 * Clippings: articles, essays and newsletters a reader keeps, each with their own thought
 * and an optional quote. Local-first like the shelf: localStorage + cross-tab sync.
 */

const STORAGE_KEY = "readers-attic:clippings:v1";
const ClippingsContext = createContext(null);

const makeId = () =>
  window.crypto?.randomUUID?.() ?? `clip-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/** Normalise a link so the same article saved twice is recognised (drops tracking params and the hash). */
export function canonical(href) {
  try {
    const u = new URL(href);
    [...u.searchParams.keys()].forEach((k) => /^(utm_|ref$|fbclid|gclid|mc_)/i.test(k) && u.searchParams.delete(k));
    u.hash = "";
    return u.href.replace(/\/$/, "");
  } catch {
    return href;
  }
}

export function ClippingsProvider({ children }) {
  const [clippings, setClippings, whenSynced, syncStatus] = useSyncedList({
    storageKey: STORAGE_KEY,
    collectionName: "clippings",
    sortField: "savedAt",
  });

  const findByUrl = useCallback(
    (url) => clippings.find((c) => (c.kind ?? "article") === "article" && canonical(c.url) === canonical(url)) ?? null,
    [clippings],
  );

  /**
   * Pin a clipping. kind: "article" (a whole piece) or "quote" (a passage you selected).
   * Saving the same article again, or the same quote from the same page, updates it instead of duplicating.
   * Returns the clipping's id.
   */
  const pin = useCallback(
    (clip) => {
      const kind = clip.kind ?? (clip.quote && !clip.title ? "quote" : "article");
      const same = (c) =>
        (c.kind ?? "article") === kind &&
        canonical(c.url) === canonical(clip.url) &&
        (kind === "article" || (c.quote ?? "").trim() === (clip.quote ?? "").trim());
      let id = makeId();
      setClippings((list) => {
        const existing = list.find(same);
        if (existing) {
          id = existing.id;
          return list.map((c) => (c === existing ? { ...c, ...clip, kind, id: c.id } : c));
        }
        return [{ ...clip, kind, id, savedAt: new Date().toISOString() }, ...list];
      });
      return id;
    },
    [setClippings],
  );

  const update = useCallback(
    (id, patch) => setClippings((list) => list.map((c) => (c.id === id ? { ...c, ...patch } : c))),
    [setClippings],
  );
  const remove = useCallback((id) => setClippings((list) => list.filter((c) => c.id !== id)), [setClippings]);

  const value = useMemo(
    () => ({ clippings, findByUrl, pin, update, remove, whenSynced, syncStatus }),
    [clippings, findByUrl, pin, update, remove, whenSynced, syncStatus],
  );
  return <ClippingsContext.Provider value={value}>{children}</ClippingsContext.Provider>;
}

export function useClippings() {
  const ctx = useContext(ClippingsContext);
  if (!ctx) throw new Error("useClippings must be used inside <ClippingsProvider>");
  return ctx;
}
