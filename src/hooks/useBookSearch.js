import { useEffect, useState } from "react";
import { searchBooks } from "../lib/googleBooks";

/** Fetches books for `query`. status: "idle" | "loading" | "success" | "error" */
export function useBookSearch(query) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ status: "idle", books: [], error: null });

  useEffect(() => {
    if (!query) {
      setState({ status: "idle", books: [], error: null });
      return undefined;
    }
    const controller = new AbortController();
    setState((s) => ({ ...s, status: "loading", error: null }));
    searchBooks(query, { signal: controller.signal })
      .then((books) => setState({ status: "success", books, error: null }))
      .catch((error) => {
        if (error.name !== "AbortError") setState({ status: "error", books: [], error });
      });
    return () => controller.abort();
  }, [query, attempt]);

  const retry = () => setAttempt((n) => n + 1);
  return { ...state, retry };
}
