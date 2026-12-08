/**
 * Shared AI call for the attic's serverless functions, using Groq's OpenAI-compatible API.
 * The key lives only in Netlify's environment (GROQ_API_KEY); it never reaches the browser.
 *
 *   text  → openai/gpt-oss-120b  (production model, strict JSON-schema outputs)
 *   image → qwen/qwen3.8-27b     (Groq's vision model; a preview model, so it can change)
 *
 * Both can be swapped without a code change via GROQ_TEXT_MODEL / GROQ_VISION_MODEL.
 */
const API_URL = "https://api.groq.com/openai/v1/chat/completions";

export const TEXT_MODEL = process.env.GROQ_TEXT_MODEL || "openai/gpt-oss-120b";
export const VISION_MODEL = process.env.GROQ_VISION_MODEL || "qwen/qwen3.8-27b";

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

export const hasKey = () => Boolean(process.env.GROQ_API_KEY);

class AIError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

/** Models sometimes wrap JSON in code fences or think out loud first; keep only the JSON object. */
function extractJson(text) {
  const cleaned = text.replace(/<think>[\s\S]*?<\/think>/g, "").replace(/```(?:json)?/g, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end <= start) throw new AIError("The librarian's answer came back garbled.", 502);
  return JSON.parse(cleaned.slice(start, end + 1));
}

/**
 * Ask the model for JSON that matches `schema` (strict JSON-schema mode).
 * `content` is a string, or OpenAI-style content parts when sending an image.
 */
export async function askForJson({ system, content, schema, name, vision = false, maxTokens = 3000 }) {
  const model = vision ? VISION_MODEL : TEXT_MODEL;
  const body = {
    model,
    max_completion_tokens: maxTokens,
    temperature: vision ? 0.1 : 0.7,
    messages: [
      { role: "system", content: system },
      { role: "user", content },
    ],
    response_format: { type: "json_schema", json_schema: { name, strict: true, schema } },
  };
  if (model.startsWith("openai/gpt-oss")) body.reasoning_effort = "low";

  const res = await fetch(API_URL, {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.GROQ_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(25000),
  });

  if (!res.ok) {
    if (res.status === 401 || res.status === 403) throw new AIError("ai-unavailable", 503);
    if (res.status === 429) throw new AIError("The attic is very busy. Try again in a minute.", 429);
    // A retired model shows up as 404 or 400 "model_decommissioned": treat as unavailable so the UI falls back.
    const detail = await res.text().catch(() => "");
    if (res.status === 404 || /decommission|does not exist|not found/i.test(detail))
      throw new AIError("ai-unavailable", 503);
    throw new AIError("The attic's librarian is away. Try again soon.", 502);
  }

  const data = await res.json();
  const text = data.choices?.[0]?.message?.content ?? "";
  if (!text) throw new AIError("The librarian didn't answer. Try again.", 502);
  return extractJson(text);
}

/** Turn any error into a response a reader can understand. Unexpected errors never leak details. */
export function toErrorResponse(error) {
  if (error instanceof AIError) {
    return json({ error: error.message }, error.status);
  }
  if (error?.name === "TimeoutError") return json({ error: "The librarian took too long. Try again." }, 504);
  return json({ error: "Something went wrong in the attic." }, 500);
}
