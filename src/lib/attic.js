/**
 * Browser client for the attic's AI endpoints (Netlify functions in /netlify/functions).
 * Every call fails soft: when the AI isn't configured, callers get `{ unavailable: true }`
 * and show a non-AI path instead of an error.
 */

async function post(path, body, signal) {
  let res;
  try {
    res = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    return { unavailable: true };
  }
  const data = await res.json().catch(() => ({}));
  // 404: running `vite dev` without `netlify dev`; 503: no API key configured.
  if (res.status === 404 || res.status === 503 || data.error === "ai-unavailable") return { unavailable: true };
  if (!res.ok) throw new Error(data.error || "Something went wrong in the attic.");
  return data;
}

export const askAttic = (mood, { signal } = {}) => post("/api/ask", { mood }, signal);

export const readShelfPhoto = async (file, { signal } = {}) =>
  post("/api/read-shelf", { image: await shrink(file) }, signal);

/** Resize a photo in the browser (longest side 1568px, JPEG) so uploads are small and fast. */
export async function shrink(file, max = 1568) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return canvas.toDataURL("image/jpeg", 0.85);
}

/** Run async jobs with a small concurrency limit, so we don't hammer the Google Books quota. */
export async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

/** Read a page's title, site and image through /api/unfurl. Falls back to the hostname if the function is unreachable. */
export async function unfurl(url, { signal } = {}) {
  const fallback = () => {
    try {
      return { url, site: new URL(url).hostname.replace(/^www\./, ""), title: "", partial: true };
    } catch {
      return null;
    }
  };
  try {
    const res = await fetch(`/api/unfurl?url=${encodeURIComponent(url)}`, { signal });
    if (res.status === 404) return fallback();
    const data = await res.json();
    if (!res.ok) return { ...fallback(), error: data.error };
    return data;
  } catch (error) {
    if (error.name === "AbortError") throw error;
    return fallback();
  }
}
