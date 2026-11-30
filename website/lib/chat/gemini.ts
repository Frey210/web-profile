function getGeminiKey(): string {
  return (
    process.env.GOOGLE_GENERATIVE_AI_KEY ||
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    ""
  ).trim();
}

type GeminiContent = {
  role: "user" | "model";
  parts: { text: string }[];
};

function extractTextFromSseLine(line: string): string {
  const trimmed = line.trim();
  if (!trimmed.startsWith("data: ")) return "";
  const jsonStr = trimmed.slice(6);
  if (!jsonStr || jsonStr === "[DONE]") return "";
  try {
    const parsed = JSON.parse(jsonStr);
    const parts = parsed?.candidates?.[0]?.content?.parts;
    if (!Array.isArray(parts)) return "";
    let out = "";
    for (const part of parts) {
      if (typeof part?.text === "string" && part.text.length > 0) {
        out += part.text;
      }
    }
    return out;
  } catch {
    return "";
  }
}

export async function createGeminiStream({
  systemPrompt,
  messages,
  contextSnippets
}: {
  systemPrompt: string;
  messages: { role: "user" | "assistant"; content: string }[];
  contextSnippets?: string[];
}): Promise<ReadableStream<Uint8Array>> {
  const apiKey = getGeminiKey();
  if (!apiKey) {
    throw new Error("Missing GOOGLE_GENERATIVE_AI_KEY");
  }

  let finalSystemPrompt = systemPrompt;
  if (contextSnippets && contextSnippets.length > 0) {
    finalSystemPrompt +=
      "\n\n--- RETRIEVED CONTEXT FROM FARIZ'S PORTFOLIO & REPOSITORIES ---\n" +
      contextSnippets.join("\n\n") +
      "\n--- END OF RETRIEVED CONTEXT ---";
  }

  const contents: GeminiContent[] = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }]
  }));

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:streamGenerateContent?alt=sse&key=${apiKey}`;

  const upstreamRes = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: finalSystemPrompt }]
      },
      contents,
      generationConfig: {
        temperature: 0.35,
        maxOutputTokens: 900
      }
    })
  });

  if (!upstreamRes.ok || !upstreamRes.body) {
    const errText = await upstreamRes.text();
    throw new Error(`Gemini upstream error ${upstreamRes.status}: ${errText}`);
  }

  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let lineBuffer = "";

  const sseToTextTransform = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      lineBuffer += decoder.decode(chunk, { stream: true });
      const lines = lineBuffer.split("\n");
      lineBuffer = lines.pop() ?? "";

      for (const line of lines) {
        const text = extractTextFromSseLine(line);
        if (text) {
          controller.enqueue(encoder.encode(text));
        }
      }
    },
    flush(controller) {
      lineBuffer += decoder.decode();
      if (lineBuffer.trim()) {
        const text = extractTextFromSseLine(lineBuffer);
        if (text) {
          controller.enqueue(encoder.encode(text));
        }
      }
    }
  });

  return upstreamRes.body.pipeThrough(sseToTextTransform);
}
