import type { MatchContext } from "./types";

const GEMINI_KEY = process.env.GOOGLE_GENERATIVE_AI_KEY || "";
const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export async function getQueryEmbedding(text: string): Promise<number[] | null> {
  if (!GEMINI_KEY) return null;
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-2:embedContent?key=${GEMINI_KEY}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "models/gemini-embedding-2",
        content: { parts: [{ text }] },
        outputDimensionality: 768
      })
    });

    if (!res.ok) {
      console.warn("Gemini embed error:", res.status, await res.text());
      return null;
    }

    const data = await res.json();
    return data.embedding?.values ?? null;
  } catch (err) {
    console.warn("Failed to get query embedding:", err);
    return null;
  }
}

export async function retrieveRelevantContext(
  embedding: number[],
  matchCount = 4,
  matchThreshold = 0.3
): Promise<MatchContext[]> {
  if (!SUPABASE_URL || !SUPABASE_KEY || !embedding?.length) {
    return [];
  }

  try {
    const url = `${SUPABASE_URL}/rest/v1/rpc/match_chat_contexts`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        query_embedding: embedding,
        match_threshold: matchThreshold,
        match_count: matchCount
      })
    });

    if (!res.ok) {
      console.warn("Supabase match_chat_contexts failed:", res.status, await res.text());
      return [];
    }

    const data = (await res.json()) as MatchContext[];
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.warn("Context retrieval exception:", err);
    return [];
  }
}
