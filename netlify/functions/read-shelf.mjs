import { askForJson, hasKey, json, toErrorResponse } from "../lib/ai.mjs";

/**
 * POST /api/read-shelf  { image: "data:image/jpeg;base64,..." }
 * Reads the spines (or covers) in a photo of a reader's real bookshelf and returns the titles it can see.
 * The browser resizes the photo first, so the body stays well under Netlify's 6 MB limit.
 * The photo is not stored anywhere: it is sent to the vision model once and then dropped.
 */

const SYSTEM = `You read photos of bookshelves, book stacks and book covers for Reader's Attic.
List every book whose title you can read in the photo.
Rules:
- Read titles exactly as printed. Use the author if it is visible or you are sure of it; otherwise use an empty string.
- confidence: "high" if the title is clearly legible, "medium" if partly legible, "low" if you are inferring.
- Do not invent books you cannot see. If there are no readable books, return an empty list and explain in "note".
- "note" is one short, friendly sentence for the reader (for example, a tip to retake the photo closer if spines were blurry).`;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["books", "note"],
  properties: {
    note: { type: "string" },
    books: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "author", "confidence"],
        properties: {
          title: { type: "string" },
          author: { type: "string" },
          confidence: { type: "string", enum: ["high", "medium", "low"] },
        },
      },
    },
  },
};

const DATA_URL = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/;

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Use POST" }, 405);
  if (!hasKey()) return json({ error: "ai-unavailable" }, 503);

  let image;
  try {
    ({ image } = await req.json());
  } catch {
    return json({ error: 'Send JSON like { "image": "data:image/jpeg;base64,..." }' }, 400);
  }
  const match = DATA_URL.exec(String(image ?? ""));
  if (!match) return json({ error: "That doesn't look like a JPEG, PNG or WebP photo." }, 400);
  if (match[2].length > 4_000_000) return json({ error: "That photo is too large. Try a smaller one." }, 413);

  try {
    const result = await askForJson({
      system: SYSTEM,
      content: [
        { type: "text", text: "Which books can you read in this photo? Answer in JSON." },
        { type: "image_url", image_url: { url: image } },
      ],
      schema: SCHEMA,
      name: "shelf_books",
      vision: true,
    });
    return json({ note: result.note, books: (result.books ?? []).slice(0, 60) });
  } catch (error) {
    return toErrorResponse(error);
  }
};

export const config = {
  path: "/api/read-shelf",
  rateLimit: { windowLimit: 8, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
