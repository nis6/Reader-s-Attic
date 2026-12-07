import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/**
 * Clippings: articles, essays and newsletters a reader keeps, each with their own thought
 * and an optional quote. Local-first like the shelf: localStorage + cross-tab sync.
 */

const STORAGE_KEY = "readers-attic:clippings:v1";
const ClippingsContext = createContext(null);

function readStored() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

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
  const [clippings, setClippings] = useState(readStored);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clippings));
    } catch {
      /* storage full or blocked: keep working in memory */
    }
  }, [clippings]);

  useEffect(() => {
    const onStorage = (e) => e.key === STORAGE_KEY && setClippings(readStored());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const findByUrl = useCallback(
    (url) => clippings.find((c) => canonical(c.url) === canonical(url)) ?? null,
    [clippings],
  );

  /** Pin a clipping. Saving the same link again updates the existing one instead of duplicating it. */
  const pin = useCallback((clip) => {
    const id = makeId();
    setClippings((list) => {
      const existing = list.find((c) => canonical(c.url) === canonical(clip.url));
      if (existing) return list.map((c) => (c === existing ? { ...c, ...clip, id: c.id } : c));
      return [{ ...clip, id, savedAt: new Date().toISOString() }, ...list];
    });
    return id;
  }, []);

  const update = useCallback(
    (id, patch) => setClippings((list) => list.map((c) => (c.id === id ? { ...c, ...patch } : c))),
    [],
  );
  const remove = useCallback((id) => setClippings((list) => list.filter((c) => c.id !== id)), []);

  const value = useMemo(
    () => ({ clippings, findByUrl, pin, update, remove }),
    [clippings, findByUrl, pin, update, remove],
  );
  return <ClippingsContext.Provider value={value}>{children}</ClippingsContext.Provider>;
}

export function useClippings() {
  const ctx = useContext(ClippingsContext);
  if (!ctx) throw new Error("useClippings must be used inside <ClippingsProvider>");
  return ctx;
}
