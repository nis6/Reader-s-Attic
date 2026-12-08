import { atticUrl, isSavable, saveToAttic, selectionIn } from "./attic.js";

const $ = (id) => document.getElementById(id);

const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

$("open").addEventListener("click", async (e) => {
  e.preventDefault();
  chrome.tabs.create({ url: `${await atticUrl()}/clippings` });
  window.close();
});

if (!tab || !isSavable(tab.url)) {
  $("main").hidden = true;
  $("blocked").hidden = false;
} else {
  const selection = await selectionIn(tab.id);
  $("site").textContent = new URL(tab.url).hostname.replace(/^www\./, "");
  $("title").textContent = tab.title || tab.url;

  if (selection) {
    $("quote").textContent = selection;
    $("quote").hidden = false;
    $("save-quote").hidden = false;
    $("save-article").classList.replace("solid", "outline");
    // A short selection might be a book title (e.g. on a review or a list of recommendations).
    if (selection.length <= 120) {
      $("save-book").hidden = false;
      $("save-book").textContent = `Add “${selection.slice(0, 40)}${selection.length > 40 ? "…" : ""}” as a book`;
    }
  }

  const go = (kind) => async () => {
    await saveToAttic({
      kind,
      url: tab.url,
      title: tab.title,
      text: kind === "article" ? "" : selection,
      thought: $("thought").value.trim(),
    });
    window.close();
  };
  $("save-quote").addEventListener("click", go("quote"));
  $("save-article").addEventListener("click", go("article"));
  $("save-book").addEventListener("click", go("book"));

  // Enter saves (Shift+Enter for a new line in the thought).
  $("thought").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      (selection ? $("save-quote") : $("save-article")).click();
    }
  });
  $("thought").focus();
}
