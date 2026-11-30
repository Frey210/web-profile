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

  // Format system instruction with retrieved context
  let finalSystemPrompt = systemPrompt;
  if (contextSnippets && contextSnippets.length > 0) {
    finalSystemPrompt += "\n\n--- RETRIEVED CONTEXT FROM FARIZ'S PORTFOLIO & REPOSITORIES ---\n" +
      contextSnippets.join("\n\n") +
      "\n--- END OF RETRIEVED CONTEXT ---";
  }

  // Format contents for Gemini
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

  const upstreamReader = upstreamRes.body.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let lineBuffer = "";

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { done, value } = await upstreamReader.read();
        if (done) {
          if (lineBuffer.trim()) {
            const trimmed = lineBuffer.trim();
            if (trimmed.startsWith("data: ")) {
              const jsonStr = trimmed.slice(6);
              try {
                const parsed = JSON.parse(jsonStr);
                const chunk = parsed?.candidates?.[0]?.content?.parts?.[0]?.text;
                if (chunk) controller.enqueue(encoder.encode(chunk));
              } catch {
                // Ignore parse errors on terminal fragment
              }
            }
          }
          controller.close();
          return;
        }

        lineBuffer += decoder.decode(value, { stream: true });
        const lines = lineBuffer.split("\n");
        lineBuffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data: ")) continue;
          const jsonStr = trimmed.slice(6);
          if (jsonStr === "[DONE]") continue;

          try {
            const parsed = JSON.parse(jsonStr);
            const chunk = parsed?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (chunk) {
              controller.enqueue(encoder.encode(chunk));
            }
          } catch {
            // Incomplete JSON or malformed chunk, skip
          }
        }
      } catch (err) {
        controller.error(err);
      }
    },
    cancel() {
      upstreamReader.cancel();
    }
  });
}
