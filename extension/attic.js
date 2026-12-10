// Shared by the background worker, popup and options page.
export const DEFAULT_ATTIC = "https://readers-attic.netlify.app";

export async function atticUrl() {
  const { attic } = await chrome.storage.sync.get({ attic: DEFAULT_ATTIC });
  return attic.replace(/\/+$/, "");
}

/**
 * Open the attic's /save page in a small window. The web app does the saving (it's already signed in),
 * shows what was saved, and closes itself. The extension never sees your account or your data.
 */
export async function saveToAttic({ kind, url = "", title = "", text = "", thought = "" }) {
  const base = await atticUrl();
  const params = new URLSearchParams({ kind, from: "extension" });
  if (url) params.set("url", url);
  if (title) params.set("title", title.slice(0, 300));
  if (text) params.set("text", text.slice(0, 1200));
  if (thought) params.set("thought", thought.slice(0, 600));
  const width = 440;
  const height = 620;
  const current = await chrome.windows.getCurrent().catch(() => null);
  const left = current ? Math.max(0, (current.left ?? 0) + (current.width ?? width) - width - 24) : undefined;
  const top = current ? (current.top ?? 0) + 72 : undefined;
  await chrome.windows.create({ url: `${base}/save?${params}`, type: "popup", width, height, left, top, focused: true });
}

/** Read the selected text in a tab. Returns "" on pages extensions can't touch (chrome://, the Web Store). */
export async function selectionIn(tabId) {
  try {
    const [res] = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => String(window.getSelection() ?? "").trim(),
    });
    return res?.result ?? "";
  } catch {
    return "";
  }
}

export const isSavable = (url = "") => /^https?:\/\//.test(url);
