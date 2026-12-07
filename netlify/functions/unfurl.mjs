import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

/**
 * GET /api/unfurl?url=https://...
 * Reads a public web page's title, site, author, description and preview image (Open Graph tags),
 * so a clipping looks like the piece it came from. Runs on the server because browsers block
 * reading other sites' HTML (CORS).
 *
 * Safety: only http(s), no private or local addresses (SSRF), 5 s timeout, reads at most 512 KB.
 */

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "public, max-age=3600" },
  });

/** Errors whose message is safe and useful to show the reader. */
class ReaderError extends Error {}

function isPrivate(ip) {
  if (ip.includes(":")) {
    const v = ip.toLowerCase();
    return (
      v === "::1" ||
      v === "::" ||
      v.startsWith("fc") ||
      v.startsWith("fd") ||
      v.startsWith("fe80") ||
      v.startsWith("::ffff:")
    );
  }
  const [a, b] = ip.split(".").map(Number);
  return (
    a === 10 ||
    a === 127 ||
    a === 0 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) ||
    a >= 224
  );
}

async function assertPublic(url) {
  if (!["http:", "https:"].includes(url.protocol))
    throw new ReaderError("Only web links (http or https) can be clipped.");
  const host = url.hostname;
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal"))
    throw new ReaderError("That link isn't public.");
  const addresses = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  if (addresses.some(({ address }) => isPrivate(address))) throw new ReaderError("That link isn't public.");
}

const decode = (s = "") =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, " ")
    .trim();

function meta(html, ...names) {
  for (const name of names) {
    const re = new RegExp(
      `<meta[^>]+(?:property|name)=["']${name}["'][^>]*content=["']([^"']*)["']|<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${name}["']`,
      "i",
    );
    const m = re.exec(html);
    if (m) return decode(m[1] ?? m[2]);
  }
  return "";
}

async function readCapped(res, max = 512 * 1024) {
  const reader = res.body.getReader();
  const chunks = [];
  let size = 0;
  while (size < max) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.length;
  }
  reader.cancel().catch(() => {});
  return new TextDecoder().decode(Buffer.concat(chunks));
}

export default async (req) => {
  const raw = new URL(req.url).searchParams.get("url") ?? "";
  let url;
  try {
    url = new URL(raw);
  } catch {
    return json({ error: "That doesn't look like a link." }, 400);
  }

  try {
    // Follow up to 3 redirects by hand, checking every hop is still public.
    let res;
    for (let hop = 0; hop < 4; hop += 1) {
      await assertPublic(url);
      res = await fetch(url, {
        redirect: "manual",
        signal: AbortSignal.timeout(5000),
        headers: { "user-agent": "ReadersAtticBot/1.0 (+link preview)", accept: "text/html" },
      });
      const next = res.status >= 300 && res.status < 400 && res.headers.get("location");
      if (!next) break;
      url = new URL(next, url);
    }
    if (!res.ok || !(res.headers.get("content-type") ?? "").includes("html")) {
      return json({ url: url.href, site: url.hostname.replace(/^www\./, ""), title: "", partial: true });
    }
    const html = await readCapped(res);
    const title =
      meta(html, "og:title", "twitter:title") || decode(/<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1] ?? "");
    let image = meta(html, "og:image", "twitter:image");
    if (image) {
      try {
        image = new URL(image, url).href;
        if (!image.startsWith("https://")) image = "";
      } catch {
        image = "";
      }
    }
    return json({
      url: url.href,
      title,
      site: meta(html, "og:site_name") || url.hostname.replace(/^www\./, ""),
      author: meta(html, "author", "article:author", "twitter:creator"),
      description: meta(html, "og:description", "description", "twitter:description").slice(0, 300),
      image,
    });
  } catch (error) {
    let message = "Couldn't reach that site. You can still pin it and add the title yourself.";
    if (error.name === "TimeoutError") message = "That site took too long to answer.";
    if (error instanceof ReaderError) message = error.message;
    return json({ error: message }, 422);
  }
};

export const config = {
  path: "/api/unfurl",
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
