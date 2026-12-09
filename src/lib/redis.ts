import { Redis } from "@upstash/redis";

// Finds the Upstash database settings. Depending on how the database was
// connected in Vercel, they can be named UPSTASH_REDIS_REST_URL/TOKEN,
// KV_REST_API_URL/TOKEN, or either of those with a custom prefix (for example
// STORAGE_KV_REST_API_URL), or only an Upstash REDIS_URL / KV_URL connection
// string. Read-only tokens are skipped.
function findConfig(): { url: string; token: string } | null {
  const env = process.env;
  const pairs: [string, string][] = [
    ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"],
    ["KV_REST_API_URL", "KV_REST_API_TOKEN"],
  ];
  for (const name of Object.keys(env)) {
    for (const suffix of ["KV_REST_API_URL", "REDIS_REST_URL"]) {
      if (name.endsWith(suffix) && name !== suffix) {
        pairs.push([name, name.replace(/URL$/, "TOKEN")]);
      }
    }
  }
  for (const [urlName, tokenName] of pairs) {
    const url = env[urlName];
    const token = env[tokenName];
    if (url && token) return { url, token };
  }
  // Some integrations only set a connection string such as
  // rediss://default:TOKEN@name.upstash.io:6379 (REDIS_URL or KV_URL). For
  // Upstash, the same host and token work for the REST API.
  for (const name of Object.keys(env)) {
    if (!/(^|_)(REDIS_URL|KV_URL)$/.test(name)) continue;
    try {
      const parsed = new URL(env[name] ?? "");
      if (parsed.hostname.endsWith(".upstash.io") && parsed.password) {
        return { url: `https://${parsed.hostname}`, token: decodeURIComponent(parsed.password) };
      }
    } catch {
      // Not a URL.
    }
  }
  return null;
}

let redis: Redis | null | undefined;

// The shared database, or null when none is set up (local development).
export function getRedis(): Redis | null {
  if (redis === undefined) {
    const config = findConfig();
    redis = config ? new Redis(config) : null;
  }
  return redis;
}

// Teacher accounts must be stored in the shared database: on Vercel each page
// and API route can run on a different server, so memory isn't shared.
export function sharedStorageMissing(): boolean {
  return process.env.NODE_ENV === "production" && !getRedis() && !process.env.MMA_ALLOW_MEMORY_STORE;
}
