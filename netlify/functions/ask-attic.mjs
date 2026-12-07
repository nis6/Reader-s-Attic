import { askForJson, hasKey, json, toErrorResponse } from "../lib/claude.mjs";

/**
 * POST /api/ask  { mood: string }
 * Turns a feeling ("a rainy-day book about grief that still feels hopeful") into book picks,
 * each with a one-line reason. The browser then looks each pick up on Google Books.
 */

const SYSTEM = `You are the librarian of Reader's Attic, a cosy reading app.
A reader describes a mood, a moment, or a book they loved. Recommend books that fit.
Rules:
- Recommend 6 real, published books that you are confident exist. Prefer a mix of well-known and lesser-known titles, and a mix of authors.
- "why" is one warm sentence of at most 22 words, speaking to the reader's words. No spoilers.
- "intro" is one short sentence reflecting the mood back to the reader.
- If the request is not about reading or books, gently steer: still return books that fit the feeling.`;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["intro", "picks"],
  properties: {
    intro: { type: "string" },
    picks: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "author", "why"],
        properties: {
          title: { type: "string" },
          author: { type: "string" },
          why: { type: "string" },
        },
      },
    },
  },
};

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Use POST" }, 405);
  if (!hasKey()) return json({ error: "ai-unavailable" }, 503);

  let mood;
  try {
    ({ mood } = await req.json());
  } catch {
    return json({ error: 'Send JSON like { "mood": "..." }' }, 400);
  }
  mood = String(mood ?? "").trim();
  if (mood.length < 3) return json({ error: "Tell the attic a little more about the mood." }, 400);
  if (mood.length > 400) return json({ error: "Keep it under 400 characters." }, 400);

  try {
    const result = await askForJson({
      system: SYSTEM,
      content: [{ type: "text", text: `The reader says: """${mood}"""` }],
      schema: SCHEMA,
    });
    return json({ intro: result.intro, picks: (result.picks ?? []).slice(0, 6) });
  } catch (error) {
    return toErrorResponse(error);
  }
};

export const config = {
  path: "/api/ask",
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
