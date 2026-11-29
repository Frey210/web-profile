// Sliding window in-memory fallback + Upstash Redis support

type RateLimitRecord = {
  count: number;
  resetAt: number;
};

const memoryStore = new Map<string, RateLimitRecord>();

export async function checkRateLimit(
  ip: string,
  limit = 12,
  windowSeconds = 60
): Promise<{ allowed: boolean; remaining: number; reset: number }> {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (upstashUrl && upstashToken) {
    try {
      const key = `ratelimit:chat:${ip}`;
      const url = `${upstashUrl.replace(/\/+$/, "")}/pipeline`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify([
          ["INCR", key],
          ["EXPIRE", key, windowSeconds, "NX"]
        ])
      });

      if (res.ok) {
        const [incrRes] = await res.json();
        const count = Number(incrRes?.result ?? 1);
        return {
          allowed: count <= limit,
          remaining: Math.max(0, limit - count),
          reset: Date.now() + windowSeconds * 1000
        };
      }
    } catch {
      // Fallback to memory store on network error
    }
  }

  // Memory sliding window
  const now = Date.now();
  const record = memoryStore.get(ip);

  // Clean memory store if too large
  if (memoryStore.size > 2000) {
    for (const [key, val] of memoryStore.entries()) {
      if (val.resetAt < now) memoryStore.delete(key);
    }
  }

  if (!record || record.resetAt < now) {
    memoryStore.set(ip, { count: 1, resetAt: now + windowSeconds * 1000 });
    return { allowed: true, remaining: limit - 1, reset: now + windowSeconds * 1000 };
  }

  record.count += 1;
  const allowed = record.count <= limit;
  return {
    allowed,
    remaining: Math.max(0, limit - record.count),
    reset: record.resetAt
  };
}
