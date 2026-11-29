import { checkRateLimit } from "@/lib/chat/rate-limit";
import { SYSTEM_PROMPT } from "@/lib/chat/prompts";
import { getQueryEmbedding, retrieveRelevantContext } from "@/lib/chat/context";
import { createGeminiStream } from "@/lib/chat/gemini";

export const runtime = "edge";

type IncomingMessage = {
  role: "user" | "assistant";
  content: string;
};

export async function POST(req: Request) {
  try {
    // 1. Rate limiting by IP
    const clientIp =
      req.headers.get("cf-connecting-ip") ||
      req.headers.get("x-real-ip") ||
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "127.0.0.1";

    const rateResult = await checkRateLimit(clientIp, 15, 60);
    if (!rateResult.allowed) {
      return new Response(
        JSON.stringify({
          error: "Terlalu banyak permintaan / Too many requests. Silakan coba sesaat lagi."
        }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After": "60"
          }
        }
      );
    }

    // 2. Validate request payload
    let body: { messages?: IncomingMessage[] };
    try {
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: "Invalid JSON payload" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const messages = body.messages;
    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: "Messages array is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const lastMessage = messages[messages.length - 1];
    if (!lastMessage || lastMessage.role !== "user" || !lastMessage.content?.trim()) {
      return new Response(JSON.stringify({ error: "Valid user message required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const userQuery = lastMessage.content.trim().slice(0, 1000);

    // Keep conversation window reasonable (last 6 messages max)
    const recentMessages: IncomingMessage[] = messages.slice(-6).map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: String(m.content || "").slice(0, 1200)
    }));

    // 3. RAG Retrieval via pgvector
    let contextSnippets: string[] = [];
    try {
      const embedding = await getQueryEmbedding(userQuery);
      if (embedding) {
        const matches = await retrieveRelevantContext(embedding, 4, 0.25);
        if (matches && matches.length > 0) {
          contextSnippets = matches.map((m) =>
            m.title ? `[${m.title}]\n${m.content}` : m.content
          );
        }
      }
    } catch (err) {
      console.warn("RAG retrieval skipped or failed:", err);
    }

    // 4. Generate stream with Gemini
    const stream = await createGeminiStream({
      systemPrompt: SYSTEM_PROMPT,
      messages: recentMessages,
      contextSnippets
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Content-Type-Options": "nosniff"
      }
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    console.error("Chat API error:", err);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
