/**
 * A starter shelf, so a first-time visitor sees the generative spines straight away
 * instead of an empty page. Loaded only when the reader asks for it.
 */
const book = (id, title, author, pageCount, category, status, pagesRead = 0, owned = false) => ({
  id: `sample-${id}`,
  title,
  authors: [author],
  description: "",
  cover: null,
  year: null,
  pageCount,
  categories: [category],
  isbn: null,
  infoLink: `https://www.google.com/search?tbm=bks&q=${encodeURIComponent(`${title} ${author}`)}`,
  canPreview: false,
  status,
  owned,
  pagesRead: status === "finished" ? pageCount : pagesRead,
  note: "",
  addedAt: new Date().toISOString(),
  startedAt: status !== "want" ? new Date().toISOString() : null,
  finishedAt: status === "finished" ? new Date().toISOString() : null,
});

export const sampleShelf = [
  book("circe", "Circe", "Madeline Miller", 393, "Fiction", "finished", 0, true),
  book("pachinko", "Pachinko", "Min Jin Lee", 496, "Fiction", "reading", 212, true),
  book("dispossessed", "The Dispossessed", "Ursula K. Le Guin", 387, "Science fiction", "finished"),
  book("remains", "The Remains of the Day", "Kazuo Ishiguro", 258, "Fiction", "finished", 0, true),
  book("station", "Station Eleven", "Emily St. John Mandel", 333, "Science fiction", "want"),
  book("braiding", "Braiding Sweetgrass", "Robin Wall Kimmerer", 391, "Nature", "reading", 88),
  book("steal", "Steal Like an Artist", "Austin Kleon", 160, "Art", "finished", 0, true),
  book("solitude", "One Hundred Years of Solitude", "Gabriel García Márquez", 417, "Magical realism", "want"),
  book("design", "The Design of Everyday Things", "Don Norman", 368, "Design", "reading", 140),
  book("annakarenina", "Anna Karenina", "Leo Tolstoy", 864, "Classics", "want"),
  book("piranesi", "Piranesi", "Susanna Clarke", 272, "Fantasy", "finished", 0, true),
  book("klara", "Klara and the Sun", "Kazuo Ishiguro", 303, "Science fiction", "want"),
  book("bird", "Bird by Bird", "Anne Lamott", 238, "Writing", "finished", 0, true),
  book("earthsea", "A Wizard of Earthsea", "Ursula K. Le Guin", 183, "Fantasy", "want"),
];
