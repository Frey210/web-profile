import fs from "node:fs";
import path from "node:path";

// Load .env.local if needed
function loadEnv() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq > 0) {
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

loadEnv();

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const GEMINI_KEY = process.env.GOOGLE_GENERATIVE_AI_KEY || "";

if (!SUPABASE_URL || !SUPABASE_KEY || !GEMINI_KEY) {
  console.error("Missing SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, or GOOGLE_GENERATIVE_AI_KEY in environment.");
  process.exit(1);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getEmbedding(text, retries = 3) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-2:embedContent?key=${GEMINI_KEY}`;
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "models/gemini-embedding-2",
          content: { parts: [{ text }] },
          outputDimensionality: 768
        })
      });
      if (res.status === 429) {
        console.warn("Gemini rate limit (429), backing off...");
        await sleep(2000 * (i + 1));
        continue;
      }
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Gemini embed error ${res.status}: ${errText}`);
      }
      const data = await res.json();
      if (!data.embedding?.values) {
        throw new Error("No embedding values returned by Gemini");
      }
      return data.embedding.values;
    } catch (err) {
      if (i === retries - 1) throw err;
      await sleep(1500 * (i + 1));
    }
  }
}

function parseMarkdownToChunks(filePath) {
  const filename = path.basename(filePath);
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split("\n");

  let mainTitle = filename.replace(/\.md$/, "");
  const chunks = [];
  let currentTitle = mainTitle;
  let currentBuffer = [];

  for (const line of lines) {
    if (line.startsWith("# ")) {
      mainTitle = line.replace(/^#\s+/, "").trim();
      currentTitle = mainTitle;
    } else if (line.startsWith("## ") || line.startsWith("### ")) {
      if (currentBuffer.length > 0) {
        const text = currentBuffer.join("\n").trim();
        if (text.length > 40) {
          chunks.push({
            source: filename,
            title: `${mainTitle} > ${currentTitle}`,
            content: text
          });
        }
        currentBuffer = [];
      }
      currentTitle = line.replace(/^#{2,3}\s+/, "").trim();
      currentBuffer.push(line);
    } else {
      currentBuffer.push(line);
    }
  }

  if (currentBuffer.length > 0) {
    const text = currentBuffer.join("\n").trim();
    if (text.length > 40) {
      chunks.push({
        source: filename,
        title: `${mainTitle} > ${currentTitle}`,
        content: text
      });
    }
  }

  return chunks;
}

async function main() {
  const knowledgeDir = path.resolve(process.cwd(), "lib", "knowledge");
  if (!fs.existsSync(knowledgeDir)) {
    console.error(`Knowledge directory not found: ${knowledgeDir}`);
    process.exit(1);
  }

  const files = fs.readdirSync(knowledgeDir).filter((f) => f.endsWith(".md")).sort();
  console.log(`Found ${files.length} knowledge markdown files.`);

  const allChunks = [];
  for (const file of files) {
    const filePath = path.join(knowledgeDir, file);
    const chunks = parseMarkdownToChunks(filePath);
    allChunks.push(...chunks);
    console.log(`- ${file}: parsed ${chunks.length} sections`);
  }

  console.log(`Total sections to embed: ${allChunks.length}`);

  // Test Supabase connection
  console.log("Checking Supabase permissions on public.chat_contexts...");
  const checkRes = await fetch(`${SUPABASE_URL}/rest/v1/chat_contexts?select=id&limit=1`, {
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`
    }
  });

  if (!checkRes.ok) {
    const errText = await checkRes.text();
    console.error(`Supabase check failed (${checkRes.status}): ${errText}`);
    console.error("\nRun this SQL in the Supabase SQL Editor to grant table privileges:");
    console.error(`
GRANT ALL ON TABLE public.chat_contexts TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT EXECUTE ON FUNCTION public.match_chat_contexts TO service_role;
GRANT SELECT ON TABLE public.chat_contexts TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.match_chat_contexts TO anon, authenticated;
    `);
    process.exit(1);
  }

  // Clear existing records
  console.log("Clearing existing chat_contexts...");
  const deleteRes = await fetch(`${SUPABASE_URL}/rest/v1/chat_contexts?id=neq.0`, {
    method: "DELETE",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`
    }
  });
  if (!deleteRes.ok) {
    console.warn("Delete status:", deleteRes.status, await deleteRes.text());
  }

  // Generate embeddings and insert
  console.log("Generating embeddings and storing in Supabase...");
  const records = [];

  for (let i = 0; i < allChunks.length; i++) {
    const chunk = allChunks[i];
    const embedText = `Title: ${chunk.title}\nContent:\n${chunk.content}`;
    process.stdout.write(`Embedding [${i + 1}/${allChunks.length}] ${chunk.title.slice(0, 45)}... `);

    const embedding = await getEmbedding(embedText);
    records.push({
      source: chunk.source,
      title: chunk.title,
      content: chunk.content,
      embedding
    });
    console.log("OK");
    await sleep(150); // Be respectful of rate limits
  }

  // Insert in batches of 10
  console.log(`Inserting ${records.length} records into Supabase in batches...`);
  const batchSize = 10;
  for (let i = 0; i < records.length; i += batchSize) {
    const batch = records.slice(i, i + batchSize);
    const insertRes = await fetch(`${SUPABASE_URL}/rest/v1/chat_contexts`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify(batch)
    });

    if (!insertRes.ok) {
      const err = await insertRes.text();
      throw new Error(`Failed to insert batch ${i}: ${insertRes.status} ${err}`);
    }
    console.log(`Inserted batch ${i + 1} - ${Math.min(i + batchSize, records.length)}`);
  }

  console.log("Seeding complete! Verifying with match_chat_contexts test query...");
  const testEmbed = await getEmbedding("What is Fariz's role at Sultan Hasanuddin airport?");
  const rpcRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/match_chat_contexts`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      query_embedding: testEmbed,
      match_threshold: 0.3,
      match_count: 3
    })
  });

  if (rpcRes.ok) {
    const matches = await rpcRes.json();
    console.log(`Match RPC succeeded! Top matches count: ${matches.length}`);
    for (const m of matches) {
      console.log(`- [Score ${m.similarity?.toFixed?.(3) ?? "N/A"}] ${m.title}`);
    }
  } else {
    console.warn("RPC verification response:", rpcRes.status, await rpcRes.text());
  }
}

main().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
