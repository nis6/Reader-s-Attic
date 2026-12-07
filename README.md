# Reader's Attic

A cosy online library. You can search any book, read a preview, and keep your favourites on your own shelf.

I designed the screens, the illustrated scenes and the design system in Figma, then built them in React.

![Reader's Attic home screen](docs/screenshots/home.png)

**Live demo:** _coming soon_ · **Figma:** [Reader's Attic](https://www.figma.com/file/0uttYmHnnO2NUIYM47Xo33/Library-App?node-id=83%3A1522)

## What it does

- **Search** any book by title, author or topic through the Google Books API. The search is saved in the URL (`/search?q=...`), so you can share it. The page shows loading, empty, error and "no results" states.
- **Favourites:** the bookmark on any card saves the book to your attic shelf. Favourites are stored in `localStorage`, so they stay after a refresh and stay in sync across open tabs.
- **Preview:** opens Google's embedded book viewer in a dialog you can use from the keyboard. If Google has no preview for that edition, it links to Google Books.
- **Responsive** from 360px phones to wide desktops. The home scene switches between three illustrations, one each for mobile, tablet and desktop.
- **Accessible:** semantic landmarks, a skip link, visible focus rings, labelled icon buttons, `aria-pressed` on bookmarks, Escape to close the dialog and menu, and support for reduced motion.

| Search | Favourites |
| --- | --- |
| ![Search results](docs/screenshots/search.png) | ![Favourites](docs/screenshots/favourites.png) |

| Menu | Preview |
| --- | --- |
| ![Blob menu](docs/screenshots/menu.png) | ![Preview dialog](docs/screenshots/preview.png) |

_The covers and descriptions in these screenshots are sample data._

## Design system

Every screen is built from a small design system in [`src/design-system`](src/design-system). You can browse it live at **`/design-system`** inside the app.

![Design system page](docs/screenshots/design-system.png)

- **Tokens** ([`tokens.js`](src/design-system/tokens.js)) cover the colour palette and semantic colours, two typefaces (Kulim Park for display and Monda for reading), a 1.333 type scale, a 4px spacing grid, radii, shadows, breakpoints, motion and z-index.
- **Theme:** the tokens reach every component through the styled-components `ThemeProvider`. There are mobile-first `media` helpers and an `accentCycle` for the brand's multicolour letters.
- **Components:** `Button` (solid, outline and ghost), `IconButton`, `Heading`, `Text`, `Eyebrow`, `AccentWord`, `Container`, `Stack`, `Card`, `SearchField`, `EmptyState`, `Skeleton` and `Modal`.

```jsx
import { Button, Card, Heading, Text } from "./design-system";

<Card>
  <Heading as="h3" $size="lg">A Little Life</Heading>
  <Text $tone="muted" $clamp={3}>{description}</Text>
  <Button $size="sm">Preview</Button>
</Card>
```

## Tech

React 18, React Router 6, styled-components 6, Vite, ESLint and Prettier.

```
src/
  design-system/   tokens, theme, global styles, components
  components/      app parts: Navbar, BookCard, BookGrid, PreviewModal, PageShell
  pages/           Home, Search, Favourites, DesignSystem, NotFound
  hooks/           useBookSearch (fetch, loading and error states, retry, cancels stale requests)
  context/         FavouritesContext (localStorage + cross-tab sync)
  lib/             Google Books client, embedded viewer loader
```

## Run it locally

```bash
npm install
cp .env.example .env   # optional: add your Google Books API key
npm run dev
```

Search works without a key on Google's anonymous quota. With a key you get a higher limit. Restrict the key to your domain in Google Cloud Console.

Deploying to Netlify works with no extra setup, because `netlify.toml` sets the build and the single-page-app redirects.

## Story

I started this in 2021 to learn React, styled-components and a design-to-code workflow. My notes from that time are in [`docs/learning-notes.md`](docs/learning-notes.md). In 2026 I came back to it. I rebuilt it on a proper design system, made favourites real, fixed the responsive layout and added accessibility. I also moved from Parcel 1 to Vite, which cut the JavaScript bundle from 3.4 MB to about 240 KB.

---

Designed and built by [Nisha Chauhan](https://github.com/nis6).
