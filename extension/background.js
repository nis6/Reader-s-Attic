import { isSavable, saveToAttic, selectionIn } from "./attic.js";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: "quote", title: "Save quote to Reader's Attic", contexts: ["selection"] });
    chrome.contextMenus.create({ id: "book", title: "Add “%s” to my shelf", contexts: ["selection"] });
    chrome.contextMenus.create({ id: "article", title: "Save this article to Reader's Attic", contexts: ["page", "link"] });
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  const pageUrl = info.linkUrl || info.pageUrl || tab?.url || "";
  if (info.menuItemId === "quote") {
    saveToAttic({ kind: "quote", url: tab?.url, title: tab?.title, text: info.selectionText });
  } else if (info.menuItemId === "book") {
    saveToAttic({ kind: "book", text: info.selectionText });
  } else if (info.menuItemId === "article" && isSavable(pageUrl)) {
    // A right-clicked link is saved as that link; otherwise the page you're on.
    saveToAttic({ kind: "article", url: pageUrl, title: info.linkUrl ? "" : tab?.title });
  }
});

// Alt+Shift+S: selected text becomes a quote; with nothing selected, the page is saved as an article.
chrome.commands.onCommand.addListener(async (command, tab) => {
  if (command !== "save-to-attic" || !tab?.id || !isSavable(tab.url)) return;
  const text = await selectionIn(tab.id);
  saveToAttic(text ? { kind: "quote", url: tab.url, title: tab.title, text } : { kind: "article", url: tab.url, title: tab.title });
});
