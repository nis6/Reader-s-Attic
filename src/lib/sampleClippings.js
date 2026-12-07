/**
 * A starter wall for first-time visitors. Real, well-known essays; the thoughts and quotes are
 * written as examples of how a reader might use the wall, and are labelled as a sample in the UI.
 */
const clip = (id, url, site, title, thought, quote = "") => ({
  id: `sample-clip-${id}`,
  url,
  site,
  title,
  author: "",
  description: "",
  image: "",
  thought,
  quote,
  sample: true,
  savedAt: new Date().toISOString(),
});

export const sampleClippings = [
  clip(
    "great-work",
    "https://paulgraham.com/greatwork.html",
    "paulgraham.com",
    "How to Do Great Work",
    "Curiosity first, then the ambition follows. Permission to follow the weird thing I keep coming back to.",
    "Develop a habit of working on your own projects.",
  ),
  clip(
    "1000-fans",
    "https://kk.org/thetechnium/1000-true-fans/",
    "The Technium",
    "1,000 True Fans",
    "A creative career doesn't need millions of people. It needs a thousand who really care. Feels doable.",
  ),
  clip(
    "makers-schedule",
    "https://paulgraham.com/makersschedule.html",
    "paulgraham.com",
    "Maker's Schedule, Manager's Schedule",
    "Why one meeting at 2pm ruins my whole afternoon of building. Block mornings for making.",
    "A single meeting can blow a whole afternoon.",
  ),
  clip(
    "how-to-read",
    "https://www.gutenberg.org/ebooks/search/?query=woolf",
    "Project Gutenberg",
    "How Should One Read a Book? (Virginia Woolf)",
    "Read as the author's fellow worker, not their judge. Then judge, later, from far away.",
    "The only advice, indeed, that one person can give another about reading is to take no advice.",
  ),
  clip(
    "slow-web",
    "https://www.robinsloan.com/lab/",
    "Robin Sloan",
    "Notes from Robin Sloan's lab",
    "Small, handmade internet things. This is the energy I want Reader's Attic to have.",
  ),
];
