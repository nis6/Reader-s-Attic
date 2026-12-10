import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";

/**
 * A list of items with an `id`, kept in one of two places:
 *   signed out / local mode → localStorage (synced across tabs)
 *   signed in              → Firestore at users/{uid}/{collectionName}/{id} (synced across devices)
 *
 * Callers use it like useState: setList(updater). The hook diffs the old and new lists and writes
 * only what changed. Edits to an existing item (typing a note) are debounced; adds and deletes
 * are written straight away. whenSynced() resolves once pending writes have been sent, which the
 * extension's save window awaits before it closes.
 *
 * On first sign-in on a device, whatever was saved locally is uploaded, so nothing is lost.
 */

const DEBOUNCE_MS = 600;

function readLocal(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved : null;
  } catch {
    return null;
  }
}

function writeLocal(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    /* storage full or blocked: keep working in memory */
  }
}

/** Firestore rejects `undefined`; a JSON round-trip drops it. */
const clean = (item) => JSON.parse(JSON.stringify(item));
const newestFirst = (field) => (a, b) => String(b[field] ?? "").localeCompare(String(a[field] ?? ""));

export function useSyncedList({ storageKey, collectionName, sortField, initialLocal = () => [] }) {
  const { status, user, fb } = useAuth();
  const [list, setListState] = useState(() => readLocal(storageKey) ?? initialLocal());
  const listRef = useRef(list);
  const cloud = useRef(null); // { col, fs, db } while signed in
  const timers = useRef(new Map());
  const pending = useRef(new Set());
  /** Where writes go right now: "pending" until the first effect runs, then "local" or "cloud". */
  const [mode, setMode] = useState("pending");

  const track = (promise) => {
    pending.current.add(promise);
    promise.catch(() => {}).finally(() => pending.current.delete(promise));
    return promise;
  };

  // ---- local mode ----------------------------------------------------------
  useEffect(() => {
    if (status === "signed-in" || status === "loading") return undefined;
    const fresh = readLocal(storageKey) ?? initialLocal();
    listRef.current = fresh;
    setListState(fresh);
    setMode("local");
    const onStorage = (e) => {
      if (e.key !== storageKey) return;
      const next = readLocal(storageKey) ?? [];
      listRef.current = next;
      setListState(next);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, storageKey]);

  // ---- cloud mode ----------------------------------------------------------
  useEffect(() => {
    if (status !== "signed-in" || !user || !fb) return undefined;
    const { fs, db } = fb;
    const col = fs.collection(db, "users", user.uid, collectionName);
    cloud.current = { col, fs, db };
    setMode("cloud");

    // One-time upload of anything saved on this device before signing in.
    const local = readLocal(storageKey) ?? [];
    if (local.length) {
      const batch = fs.writeBatch(db);
      local.slice(0, 450).forEach((item) => batch.set(fs.doc(col, String(item.id)), clean(item), { merge: true }));
      track(batch.commit().then(() => localStorage.removeItem(storageKey)));
    }

    const unsub = fs.onSnapshot(col, (snap) => {
      const items = snap.docs.map((d) => d.data()).sort(newestFirst(sortField));
      listRef.current = items;
      setListState(items);
    });
    return () => {
      unsub();
      cloud.current = null;
      setMode("pending");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, user?.uid, fb, collectionName, storageKey]);

  const writeCloud = useCallback((prev, next) => {
    const { col, fs } = cloud.current;
    const before = new Map(prev.map((i) => [String(i.id), i]));
    const after = new Map(next.map((i) => [String(i.id), i]));

    for (const [id, item] of after) {
      const old = before.get(id);
      if (old && JSON.stringify(old) === JSON.stringify(item)) continue;
      clearTimeout(timers.current.get(id));
      const write = () => {
        timers.current.delete(id);
        return track(fs.setDoc(fs.doc(col, id), clean(item)));
      };
      if (!old) write();
      else timers.current.set(id, setTimeout(write, DEBOUNCE_MS));
    }
    for (const id of before.keys()) {
      if (after.has(id)) continue;
      clearTimeout(timers.current.get(id));
      timers.current.delete(id);
      track(fs.deleteDoc(fs.doc(col, id)));
    }
  }, []);

  const setList = useCallback(
    (updater) => {
      const prev = listRef.current;
      const next = typeof updater === "function" ? updater(prev) : updater;
      if (next === prev) return;
      listRef.current = next;
      setListState(next);
      if (cloud.current) writeCloud(prev, next);
      else writeLocal(storageKey, next);
    },
    [storageKey, writeCloud],
  );

  /** Resolve when every queued write has reached Firestore (or immediately in local mode). */
  const whenSynced = useCallback(async () => {
    // Flush debounced edits now instead of waiting for the timer.
    for (const [id, t] of timers.current) {
      clearTimeout(t);
      timers.current.delete(id);
      const item = listRef.current.find((i) => String(i.id) === id);
      if (item && cloud.current)
        track(cloud.current.fs.setDoc(cloud.current.fs.doc(cloud.current.col, id), clean(item)));
    }
    // Never hang forever (e.g. offline): Firestore keeps queued writes and sends them when back online.
    await Promise.race([Promise.allSettled([...pending.current]), new Promise((r) => setTimeout(r, 8000))]);
  }, []);

  return [list, setList, whenSynced, mode];
}
