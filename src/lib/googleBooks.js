const API_URL = "https://www.googleapis.com/books/v1/volumes";
const API_KEY = import.meta.env.VITE_GOOGLE_BOOKS_API_KEY;

/** Turn a Google Books volume into the small shape the UI needs. */
export function toBook(volume) {
  const info = volume.volumeInfo ?? {};
  const isbn = info.industryIdentifiers?.find((id) => id.type.startsWith("ISBN"))?.identifier;
  const thumbnail = info.imageLinks?.thumbnail ?? info.imageLinks?.smallThumbnail;
  return {
    id: volume.id,
    title: info.title ?? "Untitled",
    authors: info.authors ?? [],
    description: info.description ?? "",
    cover: thumbnail ? thumbnail.replace("http://", "https://").replace("&edge=curl", "") : null,
    year: info.publishedDate?.slice(0, 4) ?? null,
    pageCount: info.pageCount ?? null,
    categories: info.categories ?? [],
    isbn,
    infoLink: info.infoLink ?? info.previewLink ?? null,
    canPreview: volume.accessInfo ? volume.accessInfo.viewability !== "NO_PAGES" : Boolean(isbn),
  };
}

export async function searchBooks(query, { signal } = {}) {
  const params = new URLSearchParams({ q: query, maxResults: "24", printType: "books" });
  if (API_KEY) params.set("key", API_KEY);
  const res = await fetch(`${API_URL}?${params}`, { signal });
  if (!res.ok) {
    const error = new Error(
      res.status === 429 ? "The library is busy right now. Try again in a minute." : "We couldn't reach the library.",
    );
    error.status = res.status;
    throw error;
  }
  const data = await res.json();
  return (data.items ?? []).map(toBook);
}
