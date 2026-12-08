import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import { useSearchParams } from "react-router-dom";
import PageShell from "../components/PageShell";
import Clipping from "../components/Clipping";
import { AccentWord, Button, Card, Eyebrow, Heading, Modal, Stack, Text, media } from "../design-system";
import { useClippings } from "../context/ClippingsContext";
import { unfurl } from "../lib/attic";
import { sampleClippings } from "../lib/sampleClippings";
import PushPin from "../components/PushPin";

const Field = styled.input`
  width: 100%;
  font: inherit;
  color: ${({ theme }) => theme.color.text};
  background: ${({ theme }) => theme.color.bg};
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: ${({ theme }) => theme.radius.md};
  padding: ${({ theme }) => `${theme.space[3]} ${theme.space[4]}`};
  &::placeholder {
    color: ${({ theme }) => theme.color.textMuted};
  }
`;

const Area = styled(Field).attrs({ as: "textarea" })`
  min-height: 5.5rem;
  resize: vertical;
  line-height: ${({ theme }) => theme.lineHeight.normal};
`;

const Label = styled.label`
  display: grid;
  gap: ${({ theme }) => theme.space[2]};
  font-size: ${({ theme }) => theme.fontSize.sm};
  color: ${({ theme }) => theme.color.textSubtle};
`;

const Row = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space[3]};
  ${media.md} {
    grid-template-columns: 1fr auto;
  }
`;

const fall = keyframes`
  from { opacity: 0; transform: translateY(-18px) rotate(-4deg); }
  to { opacity: 1; transform: none; }
`;

/** Masonry with CSS columns: no JS layout, and the source order stays the reading order. */
const Wall = styled.ul`
  list-style: none;
  columns: 17rem;
  column-gap: ${({ theme }) => theme.space[6]};
  padding: ${({ theme }) => `${theme.space[5]} ${theme.space[2]}`};
  > li {
    break-inside: avoid;
    margin-bottom: ${({ theme }) => theme.space[7]};
    animation: ${fall} ${({ theme }) => theme.motion.slower} ${({ theme }) => theme.motion.ease} both;
  }
`;

const Bookmarklet = styled.a`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[2]};
  padding: ${({ theme }) => `${theme.space[2]} ${theme.space[4]}`};
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.color.accent.marigold};
  color: ${({ theme }) => theme.color.textOnLight};
  font-family: ${({ theme }) => theme.font.display};
  text-decoration: none;
  cursor: grab;
`;

/** The bookmarklet opens this page with the current tab's link, title and any selected text as a quote. */
function bookmarkletCode(origin) {
  return `javascript:(()=>{const s=String(getSelection()).slice(0,500);window.open('${origin}/clippings?url='+encodeURIComponent(location.href)+'&title='+encodeURIComponent(document.title)+'&quote='+encodeURIComponent(s),'_blank')})()`;
}

const Composer = ({ initial, onPinned }) => {
  const uid = useId();
  const { pin, findByUrl } = useClippings();
  const [url, setUrl] = useState(initial.url ?? "");
  const [draft, setDraft] = useState(null);
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const thoughtRef = useRef(null);

  const read = async (href) => {
    let link = href.trim();
    if (!link) return;
    if (!/^https?:\/\//i.test(link)) link = `https://${link}`;
    setStatus("reading");
    setMessage("");
    const meta = await unfurl(link);
    if (!meta) {
      setStatus("idle");
      setMessage("That doesn't look like a link.");
      return;
    }
    const existing = findByUrl(meta.url ?? link);
    setDraft({
      kind: "article",
      url: meta.url ?? link,
      site: meta.site ?? "",
      author: meta.author ?? "",
      description: meta.description ?? "",
      image: meta.image ?? "",
      title: meta.title || initial.title || existing?.title || "",
      thought: existing?.thought ?? "",
      quote: initial.quote || existing?.quote || "",
    });
    setMessage(existing ? "You've pinned this before. Saving will update it." : (meta.error ?? ""));
    setStatus("draft");
  };

  // Arriving from the bookmarklet: read the page straight away and put the cursor in "your thought".
  useEffect(() => {
    if (initial.url) read(initial.url);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial.url]);

  useEffect(() => {
    if (status === "draft") thoughtRef.current?.focus();
  }, [status]);

  const set = (key) => (e) => setDraft((d) => ({ ...d, [key]: e.target.value }));

  return (
    <Card as="section" aria-labelledby={`${uid}-h`} style={{ transform: "none" }}>
      <Stack $gap={4}>
        <Heading as="h2" id={`${uid}-h`} $size="lg">
          Pin something you read
        </Heading>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            read(url);
          }}
        >
          <Row>
            <label htmlFor={`${uid}-url`} className="visually-hidden">
              Link to an article, essay or newsletter
            </label>
            <Field
              id={`${uid}-url`}
              type="url"
              inputMode="url"
              placeholder="Paste a link to an article, essay or Substack post"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
            <Button type="submit" $variant="solid" disabled={!url.trim() || status === "reading"}>
              {status === "reading" ? "Reading the page…" : "Clip it"}
            </Button>
          </Row>
        </form>
        <div aria-live="polite">
          {message && (
            <Text $size="sm" $tone="muted">
              {message}
            </Text>
          )}
        </div>

        {status === "draft" && draft && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onPinned(pin(draft));
              setDraft(null);
              setUrl("");
              setStatus("idle");
              setMessage("Pinned to your wall.");
            }}
          >
            <Stack $gap={4}>
              <Label>
                Title
                <Field value={draft.title} onChange={set("title")} placeholder="What's the piece called?" required />
              </Label>
              <Label>
                Your thought
                <Area
                  ref={thoughtRef}
                  value={draft.thought}
                  onChange={set("thought")}
                  maxLength={600}
                  placeholder="What did it make you think? One honest line is enough."
                />
              </Label>
              <Label>
                A line worth keeping (optional)
                <Area
                  value={draft.quote}
                  onChange={set("quote")}
                  maxLength={500}
                  placeholder="Paste a quote from the piece"
                />
              </Label>
              <Stack $direction="row" $gap={3}>
                <Button type="submit" $variant="solid">
                  Pin it to the wall
                </Button>
                <Button $variant="ghost" onClick={() => setStatus("idle")}>
                  Cancel
                </Button>
              </Stack>
            </Stack>
          </form>
        )}
      </Stack>
    </Card>
  );
};

const ClipDrawer = ({ clipId, onClose }) => {
  const uid = useId();
  const { clippings, update, remove } = useClippings();
  const clip = clippings.find((c) => c.id === clipId);
  return (
    <Modal open={Boolean(clip)} onClose={onClose} labelledBy={`${uid}-t`} variant="drawer" closeLabel="Close clipping">
      {clip && (
        <Stack $gap={5}>
          <Stack $gap={2} style={{ paddingRight: "2.5rem" }}>
            <Eyebrow>{clip.site}</Eyebrow>
            <Heading as="h2" id={`${uid}-t`} $size="xl">
              {clip.title}
            </Heading>
            {clip.description && (
              <Text $size="sm" $tone="muted">
                {clip.description}
              </Text>
            )}
          </Stack>
          <Label>
            Your thought
            <Area value={clip.thought} maxLength={600} onChange={(e) => update(clip.id, { thought: e.target.value })} />
          </Label>
          <Label>
            A line worth keeping
            <Area value={clip.quote} maxLength={500} onChange={(e) => update(clip.id, { quote: e.target.value })} />
          </Label>
          <Text $size="sm" $tone="muted">
            Saved{" "}
            {new Date(clip.savedAt).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}.
            Changes save as you type.
          </Text>
          <Stack $direction="row" $gap={3} $wrap>
            <Button as="a" $size="sm" href={clip.url} target="_blank" rel="noreferrer">
              Read the original ↗
            </Button>
            <Button
              $size="sm"
              $variant="ghost"
              style={{ marginLeft: "auto" }}
              onClick={() => {
                remove(clip.id);
                onClose();
              }}
            >
              Unpin
            </Button>
          </Stack>
        </Stack>
      )}
    </Modal>
  );
};

const Clippings = () => {
  const [params, setParams] = useSearchParams();
  const { clippings, pin } = useClippings();
  const [openId, setOpenId] = useState(null);
  const [filter, setFilter] = useState("");
  const [kind, setKind] = useState("all");
  const bookmarkRef = useRef(null);

  // Keep what the bookmarklet sent, then tidy the URL so a refresh doesn't re-open the composer.
  const [initial] = useState(() => ({
    url: params.get("url") ?? "",
    title: params.get("title") ?? "",
    quote: params.get("quote") ?? "",
  }));
  useEffect(() => {
    if (params.get("url")) setParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // React warns about javascript: URLs in JSX, so the bookmarklet's href is set directly.
  useEffect(() => {
    bookmarkRef.current?.setAttribute("href", bookmarkletCode(window.location.origin));
  }, []);

  const shown = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return clippings
      .filter((c) => kind === "all" || (c.kind ?? "article") === kind)
      .filter((c) => !q || [c.title, c.site, c.thought, c.quote].some((v) => v?.toLowerCase().includes(q)));
  }, [clippings, filter, kind]);

  return (
    <PageShell>
      <Stack $gap={7}>
        <Stack $gap={3}>
          <Eyebrow>Your commonplace book</Eyebrow>
          <Heading as="h1" $size="3xl" $weight="light">
            The <AccentWord accent={[0, 9]}>clippings</AccentWord> wall
          </Heading>
          <Text $tone="muted" style={{ maxWidth: "42rem" }}>
            Pin the articles, essays and newsletters that stay with you, each with your own thought. The link is the
            least important part. What you thought is what you&apos;ll come back for.
          </Text>
        </Stack>

        <Composer initial={initial} onPinned={() => {}} />

        <Stack $gap={3}>
          <Heading as="h2" $size="lg">
            Save from anywhere
          </Heading>
          <Text $tone="muted" $size="sm" style={{ maxWidth: "42rem" }}>
            On a computer, drag this button to your bookmarks bar. On any page, click it to clip that page here. Select
            a sentence first and it becomes your quote.
          </Text>
          <div>
            <Bookmarklet
              ref={bookmarkRef}
              href="#bookmarklet"
              onClick={(e) => e.preventDefault()}
              title="Drag me to your bookmarks bar"
            >
              <PushPin size={22} outline="currentColor" /> Clip to Reader&apos;s Attic
            </Bookmarklet>
          </div>
        </Stack>

        {clippings.length === 0 ? (
          <Stack $align="center" $gap={4} style={{ textAlign: "center", paddingBlock: "2rem" }}>
            <Heading as="h2" $size="xl" $weight="light">
              Your wall is bare
            </Heading>
            <Text $tone="muted">Clip your first piece above, or see how a lived-in wall looks.</Text>
            <Button onClick={() => sampleClippings.forEach((c) => pin(c))}>Show me a sample wall</Button>
          </Stack>
        ) : (
          <Stack $gap={4}>
            <Stack $direction="row" $justify="space-between" $align="center" $wrap style={{ gap: "1rem" }}>
              <Stack $direction="row" $gap={2} $wrap role="group" aria-label="Show">
                {[
                  ["all", `All · ${clippings.length}`],
                  ["article", `Articles · ${clippings.filter((c) => (c.kind ?? "article") === "article").length}`],
                  ["quote", `Quotes · ${clippings.filter((c) => c.kind === "quote").length}`],
                ].map(([id, label]) => (
                  <Button
                    key={id}
                    $size="sm"
                    $variant={kind === id ? "solid" : "outline"}
                    aria-pressed={kind === id}
                    onClick={() => setKind(id)}
                  >
                    {label}
                  </Button>
                ))}
              </Stack>
              <div style={{ width: "min(20rem, 100%)" }}>
                <label htmlFor="clip-filter" className="visually-hidden">
                  Search your clippings and thoughts
                </label>
                <Field
                  id="clip-filter"
                  type="search"
                  placeholder="Search your thoughts…"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                />
              </div>
            </Stack>
            {shown.length === 0 ? (
              <Text $tone="muted" style={{ paddingBlock: "2rem", textAlign: "center" }}>
                {filter ? `Nothing on the wall mentions “${filter}”.` : "Nothing here yet."}
              </Text>
            ) : (
              <Wall aria-label="Your clippings">
                {shown.map((c, i) => (
                  <li key={c.id} style={{ animationDelay: `${Math.min(i, 12) * 60}ms` }}>
                    <Clipping clip={c} onOpen={(clip) => setOpenId(clip.id)} />
                  </li>
                ))}
              </Wall>
            )}
          </Stack>
        )}
      </Stack>
      <ClipDrawer clipId={openId} onClose={() => setOpenId(null)} />
    </PageShell>
  );
};

export default Clippings;
