import Anthropic from "@anthropic-ai/sdk";

/**
 * Shared Claude call for the attic's serverless functions.
 * The API key lives only in Netlify's environment (ANTHROPIC_API_KEY); it never reaches the browser.
 */
export const MODEL = "claude-opus-5-5";

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

export const hasKey = () => Boolean(process.env.ANTHROPIC_API_KEY);

/**
 * Ask Claude for JSON that matches `schema`. Returns the parsed object.
 * Uses structured outputs, so the reply always parses, and server-side fallbacks,
 * so a rare classifier decline is retried on another model instead of failing.
 */
export async function askForJson({ system, content, schema, maxTokens = 4000 }) {
  const client = new Anthropic();
  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: { type: "json_schema", schema } },
    system,
    messages: [{ role: "user", content }],
  });

  if (response.stop_reason === "refusal") {
    const err = new Error("The attic couldn't help with that one.");
    err.status = 422;
    throw err;
  }
  const text = response.content.find((b) => b.type === "text")?.text;
  if (!text) throw new Error("Empty reply");
  return JSON.parse(text);
}

/** Map SDK errors to a status and a message a reader can understand. */
export function toErrorResponse(error) {
  if (error instanceof Anthropic.RateLimitError) {
    return json({ error: "The attic is very busy. Try again in a minute." }, 429);
  }
  if (error instanceof Anthropic.AuthenticationError) {
    return json({ error: "ai-unavailable" }, 503);
  }
  if (error instanceof Anthropic.APIError) {
    return json({ error: "The attic's librarian is away. Try again soon." }, 502);
  }
  return json({ error: error.message || "Something went wrong." }, error.status || 500);
}
