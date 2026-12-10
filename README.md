# Reader's Attic

A cosy attic for your reading life. Tell it a mood and an AI librarian finds your next book. Photograph your real bookshelf and it draws your library, one generated spine at a time.

I designed the screens, the illustrated scenes and the design system in Figma, then built them in React.

![The living shelf](docs/screenshots/shelf.png)

**Live demo:** [readers-attic.netlify.app](https://readers-attic.netlify.app) · **Figma:** [Reader's Attic](https://www.figma.com/file/0uttYmHnnO2NUIYM47Xo33/Library-App?node-id=83%3A1522)

## The idea

Reader's Attic is a **commonplace book for your reading life**: one cosy place for everything you read and what it meant to you.

- **Books** live on a shelf you can see, drawn from the books you actually own or want to read.
- **Clippings** hold the articles, essays and Substack posts that stayed with you, each pinned with your own thought.
- **Quotes** sit on index cards, so the lines you underline don't get lost.
- **AI is a quiet librarian, not the main act.** It suggests books for a mood, reads a photo of your shelf and (later) suggests links between things you saved. You always confirm before anything is added.

**Where it's going next**

1. **Chrome extension:** save any page to the attic from the toolbar (built, in review).
2. **Sign in with Google and sync:** the same attic on every device (built, in review).
3. **Red string:** a corkboard where the attic suggests connections between books, clippings and quotes, and you decide which ones to keep.
4. **Keepsakes:** tickets, notes and other small things that belong with a book.

## What it does

- **The living shelf** (`/shelf`). Every book you keep is drawn as a generative SVG spine. Page count sets the width, the genre picks the pattern, and the colour comes from the brand palette. Everything is seeded from the book's id, so a book looks the same on every device. Each book has a reading status (want to read, reading, finished), page progress, a private note and a "hard copy" bookplate. The stats (finished this year, pages read) are derived, never stored, so they can't drift.
- **Ask the attic** (`/ask`). Describe a feeling ("a rainy Sunday, slow and tender") and an AI librarian picks six books, each with a one-line reason. Each pick is matched on Google Books for a cover and a one-tap "add to shelf". The URL holds the mood, so you can share it.
- **Add the books you own** (`/import`). Photograph your bookshelf, or paste a list of titles. A vision model reads the spines, each title is matched on Google Books, and you confirm the list before anything is added. The photo is resized in the browser, read once and never stored.
- **The clippings wall** (`/clippings`). A commonplace book for the web: pin articles, essays and Substack posts as paper clippings, each with **your thought** and an optional quote on a ruled index card. Paste a link, or use the **bookmarklet** to clip any page in one click (selected text becomes the quote). A server function reads the page's title, site and image, with SSRF protection, a timeout and a size cap. Search runs across your thoughts, not just titles.
- **Chrome extension + Google sign-in** ([`extension/`](extension)). Select text on any page and right-click "Save quote", save the whole article, or add a selected book title to your shelf. A small window shows what was saved and closes itself. Sign in with Google and your shelf and clippings sync across devices (Firebase Auth + Firestore, locked down per user by [`firestore.rules`](firestore.rules)). Without Firebase configured, everything still works on one device.
- **Search** any book by title, author or topic, with loading, empty, error and "no results" states.
- **Fails soft.** Without an AI key, mood search falls back to a keyword search and photo import points to typed titles. Nothing breaks.
- **Local-first, cloud when you want it.** Signed out, everything lives in `localStorage` and syncs across tabs. Sign in with Google and it moves to Firestore: whatever you saved on the device is uploaded on first sign-in, edits are debounced, and only changed items are written. The Firebase SDK is lazy-loaded, so it costs nothing until you sign in. Old v1 favourites are migrated to the shelf automatically.
- **Accessible:** arrow keys move along the shelf like a real one, dialogs trap focus and return it, status controls are real radio buttons, every spine has a spoken label, and all motion respects reduced-motion settings.

![The clippings wall](docs/screenshots/clippings.png)

| Book drawer | Import | Mobile |
| --- | --- | --- |
| ![Book drawer](docs/screenshots/book-drawer.png) | ![Import](docs/screenshots/import.png) | ![Mobile shelf](docs/screenshots/shelf-mobile.png) |

## How the AI works

Two small Netlify functions in [`netlify/functions`](netlify/functions) call open-source models on [Groq](https://groq.com) (free tier): `openai/gpt-oss-120b` for mood picks and `qwen/qwen3.8-27b` for reading shelf photos. Both use **strict JSON-schema outputs**, so every reply is valid JSON in a fixed schema. Models can be swapped with `GROQ_TEXT_MODEL` / `GROQ_VISION_MODEL`, and if a model is retired the app falls back instead of breaking. The API key stays on the server, input is validated and size-capped, and each endpoint has a per-IP rate limit. The browser only ever sees book titles and reasons.

| Endpoint | In | Out |
| --- | --- | --- |
| `POST /api/ask` | `{ mood }` | `{ intro, picks: [{ title, author, why }] }` |
| `POST /api/read-shelf` | `{ image }` (data URL) | `{ note, books: [{ title, author, confidence }] }` |
| `GET /api/unfurl?url=` | a public link | `{ url, title, site, author, description, image }` (no AI) |

## Design system

Every screen is built from a small design system in [`src/design-system`](src/design-system). You can browse it live at **`/design-system`** inside the app.

![Design system page](docs/screenshots/design-system.png)

- **Tokens** ([`tokens.js`](src/design-system/tokens.js)) cover the colour palette and semantic colours, two typefaces (Kulim Park for display and Monda for reading), a 1.333 type scale, a 4px spacing grid, radii, shadows, breakpoints, motion and z-index.
- **Theme:** the tokens reach every component through the styled-components `ThemeProvider`. There are mobile-first `media` helpers and an `accentCycle` for the brand's multicolour letters.
- **Generative spines** ([`spine.js`](src/lib/spine.js)): seeded PRNG, six patterns, spine ink and status colours are tokens too.
- **Motion:** `fast` to `slower` durations, a calm ease, one spring reserved for pulling a spine off the shelf, and a stagger step for lists.
- **Illustrations:** every illustration, including the logo, was composed by me. I started from free SVG assets, then modified, restructured and recomposed them into new scenes in this palette.
- **Components:** `Button` (primary, solid, outline and ghost), `IconButton`, `Heading`, `Text`, `Eyebrow`, `AccentWord`, `Container`, `Stack`, `Card`, `SearchField`, `EmptyState`, `Skeleton` and `Modal`.

```jsx
import { Button, Card, Heading, Text } from "./design-system";

<Card>
  <Heading as="h3" $size="lg">A Little Life</Heading>
  <Text $tone="muted" $clamp={3}>{description}</Text>
  <Button $size="sm">Preview</Button>
</Card>
```

## Tech

React 18, React Router 6, styled-components 6, Vite, Netlify Functions, Groq (gpt-oss, Qwen vision), ESLint and Prettier. Pages are code-split, so the shelf, AI and design-system code only loads when you visit them.

```
src/
  design-system/   tokens, theme, global styles, components
  components/      app parts: Navbar, BookCard, BookGrid, PreviewModal, PageShell, Spine, Clipping, PushPin
  pages/           Home, Search, Ask, Shelf, Import, Clippings, DesignSystem, NotFound
  hooks/           useBookSearch (fetch, loading and error states, retry, cancels stale requests)
  context/         ShelfContext (statuses, progress, notes, owned copies) and ClippingsContext; localStorage + cross-tab sync
  lib/             spine generator, AI client, Google Books client, embedded viewer loader
netlify/
  functions/       ask-attic (mood → picks), read-shelf (photo → titles), unfurl (link → title, site, image)
  lib/             shared Groq call: strict JSON-schema outputs, model config, error mapping
```

## Run it locally

```bash
npm install
cp .env.example .env   # optional: Google Books key, and GROQ_API_KEY for the AI features
npx netlify dev        # runs the app and the AI functions together
# or: npm run dev      # app only; AI features fall back gracefully
```

Search works without a key on Google's anonymous quota. With a key you get a higher limit. Restrict the key to your domain in Google Cloud Console.

Deploying to Netlify works with no extra setup, because `netlify.toml` sets the build and the single-page-app redirects.

## Story

I started this in 2021 to learn React, styled-components and a design-to-code workflow. My notes from that time are in [`docs/learning-notes.md`](docs/learning-notes.md). In 2026 I came back to it. I rebuilt it on a proper design system, made favourites real, fixed the responsive layout and added accessibility. I also moved from Parcel 1 to Vite, which cut the JavaScript bundle from 3.4 MB to about 240 KB.

---

Designed and built by [Nisha Chauhan](https://github.com/nis6).
