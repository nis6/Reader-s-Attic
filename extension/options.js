import { DEFAULT_ATTIC, atticUrl } from "./attic.js";

const input = document.getElementById("attic");
const status = document.getElementById("status");
input.value = await atticUrl();

document.getElementById("save").addEventListener("click", async () => {
  try {
    const url = new URL(input.value.trim());
    if (url.protocol !== "https:" && url.hostname !== "localhost") throw new Error();
    await chrome.storage.sync.set({ attic: url.origin });
    input.value = url.origin;
    status.textContent = "Saved.";
  } catch {
    status.textContent = "That doesn't look like a web address (it should start with https://).";
  }
});

document.getElementById("reset").addEventListener("click", async () => {
  await chrome.storage.sync.set({ attic: DEFAULT_ATTIC });
  input.value = DEFAULT_ATTIC;
  status.textContent = "Back to the default.";
});
