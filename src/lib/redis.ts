import { Redis } from "@upstash/redis";
import { createClient } from "redis";

// The site's shared database. Two kinds are supported:
//   - Upstash (REST API): UPSTASH_REDIS_REST_URL/TOKEN or KV_REST_API_URL/TOKEN,
//     with or without a custom prefix such as STORAGE_KV_REST_API_URL;
//   - any standard Redis server from a REDIS_URL / KV_URL connection string
//     (for example the "Redis" database in Vercel's Storage tab).
// Everything uses this small set of commands, with values stored as JSON.
export interface KV {
  get<T>(key: string): Promise<T | null>;
  // Returns false if nx was set and the key already existed.
  set(key: string, value: unknown, options?: { ex?: number; nx?: boolean }): Promise<boolean>;
  hget<T>(key: string, field: string): Promise<T | null>;
  hset(key: string, field: string, value: unknown): Promise<void>;
  hgetall<T>(key: string): Promise<Record<string, T>>;
  expire(key: string, seconds: number): Promise<void>;
  // Adds one and returns the new count; the key expires after ttlSeconds.
  incr(key: string, ttlSeconds: number): Promise<number>;
}

function findRestConfig(): { url: string; token: string } | null {
  const env = process.env;
  const pairs: [string, string][] = [
    ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"],
    ["KV_REST_API_URL", "KV_REST_API_TOKEN"],
  ];
  for (const name of Object.keys(env)) {
    for (const suffix of ["KV_REST_API_URL", "REDIS_REST_URL"]) {
      if (name.endsWith(suffix) && name !== suffix) pairs.push([name, name.replace(/URL$/, "TOKEN")]);
    }
  }
  for (const [urlName, tokenName] of pairs) {
    const url = env[urlName];
    const token = env[tokenName];
    if (url && token) return { url, token };
  }
  return null;
}

function findConnectionString(): string | null {
  const env = process.env;
  for (const name of Object.keys(env)) {
    const value = env[name];
    if (/(^|_)(REDIS_URL|KV_URL)$/.test(name) && value && /^rediss?:\/\//.test(value)) return value;
  }
  return null;
}

class UpstashKV implements KV {
  constructor(private redis: Redis) {}
  get<T>(key: string) {
    return this.redis.get<T>(key);
  }
  async set(key: string, value: unknown, options: { ex?: number; nx?: boolean } = {}) {
    const result = options.ex
      ? options.nx
        ? await this.redis.set(key, value, { ex: options.ex, nx: true })
        : await this.redis.set(key, value, { ex: options.ex })
      : options.nx
        ? await this.redis.set(key, value, { nx: true })
        : await this.redis.set(key, value);
    return result === "OK";
  }
  hget<T>(key: string, field: string) {
    return this.redis.hget<T>(key, field);
  }
  async hset(key: string, field: string, value: unknown) {
    await this.redis.hset(key, { [field]: value });
  }
  async hgetall<T>(key: string) {
    return (await this.redis.hgetall<Record<string, T>>(key)) ?? {};
  }
  async expire(key: string, seconds: number) {
    await this.redis.expire(key, seconds);
  }
  async incr(key: string, ttlSeconds: number) {
    const count = await this.redis.incr(key);
    if (count === 1) await this.redis.expire(key, ttlSeconds);
    return count;
  }
}

type NodeRedis = ReturnType<typeof createClient>;

// Fail fast instead of waiting forever when the database can't be reached.
const TIMEOUT_MS = 4000;

function withTimeout<T>(promise: Promise<T>, ms = TIMEOUT_MS): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("The database didn't answer in time.")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

// A short, password-free description of a connection error, for the screen.
function describe(err: unknown, url: string): string {
  let where = "";
  try {
    const u = new URL(url);
    where = ` [${u.protocol}//${u.hostname}:${u.port || "6379"}]`;
  } catch {
    where = " [the REDIS_URL setting isn't a valid address]";
  }
  const e = err as { code?: string; message?: string } | undefined;
  const text = [e?.code, e?.message].filter(Boolean).join(": ") || String(err);
  return text.replace(/\/\/[^@\s]*@/g, "//") + where;
}

function otherScheme(url: string): string {
  return url.startsWith("rediss://") ? "redis://" + url.slice(9) : "rediss://" + url.slice(8);
}

class NodeRedisKV implements KV {
  private ready: Promise<NodeRedis> | null = null;
  private working: string | null = null;
  constructor(private url: string) {}

  private attempt(url: string): Promise<NodeRedis> {
    let lastError: unknown = null;
    const client = createClient({
      url,
      disableOfflineQueue: true,
      socket: {
        connectTimeout: 3000,
        reconnectStrategy: (retries: number, cause: Error) => {
          lastError = cause;
          return retries >= 1 ? new Error(describe(cause, url)) : 200;
        },
      },
    });
    client.on("error", (err) => {
      lastError = err;
      console.error("Redis error", describe(err, url));
    });
    client.on("end", () => {
      this.ready = null;
    });
    return new Promise<NodeRedis>((resolve, reject) => {
      const timer = setTimeout(() => {
        client.destroy?.();
        reject(new Error(lastError ? describe(lastError, url) : `The database didn't answer in time.${describe("", url)}`));
      }, TIMEOUT_MS);
      client.connect().then(
        () => {
          clearTimeout(timer);
          resolve(client as NodeRedis);
        },
        (err) => {
          clearTimeout(timer);
          client.destroy?.();
          reject(new Error(describe(lastError ?? err, url)));
        },
      );
    });
  }

  // Connect once per server instance. If the address fails, try it once with
  // the other scheme (secure / not secure), since that's the usual mismatch.
  private client(): Promise<NodeRedis> {
    if (!this.ready) {
      const first = this.working ?? this.url;
      const ready = this.attempt(first).catch((err) => {
        if (this.working) throw err;
        const second = otherScheme(first);
        return this.attempt(second).then(
          (c) => {
            this.working = second;
            return c;
          },
          () => {
            throw err;
          },
        );
      });
      ready.then(
        () => {
          this.working ??= first;
        },
        () => {
          this.ready = null;
        },
      );
      this.ready = ready;
    }
    return this.ready;
  }

  private async run<T>(fn: (client: NodeRedis) => Promise<T>): Promise<T> {
    return withTimeout(this.client().then(fn), TIMEOUT_MS * 2 + 1000);
  }

  private parse<T>(raw: string | null | undefined): T | null {
    if (raw == null) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return raw as unknown as T;
    }
  }

  async get<T>(key: string) {
    return this.parse<T>(await this.run((c) => c.get(key)));
  }
  async set(key: string, value: unknown, options: { ex?: number; nx?: boolean } = {}) {
    const result = await this.run((c) =>
      c.set(key, JSON.stringify(value), {
        ...(options.ex ? { EX: options.ex } : {}),
        ...(options.nx ? { NX: true as const } : {}),
      }),
    );
    return result === "OK";
  }
  async hget<T>(key: string, field: string) {
    return this.parse<T>(await this.run((c) => c.hGet(key, field)));
  }
  async hset(key: string, field: string, value: unknown) {
    await this.run((c) => c.hSet(key, field, JSON.stringify(value)));
  }
  async hgetall<T>(key: string) {
    const raw = await this.run((c) => c.hGetAll(key));
    return Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, this.parse<T>(v as string) as T]));
  }
  async expire(key: string, seconds: number) {
    await this.run((c) => c.expire(key, seconds));
  }
  async incr(key: string, ttlSeconds: number) {
    return this.run(async (c) => {
      const count = await c.incr(key);
      if (count === 1) await c.expire(key, ttlSeconds);
      return count;
    });
  }
}

let kv: KV | null | undefined;

// The shared database, or null when none is set up (local development).
export function getKV(): KV | null {
  if (kv === undefined) {
    const rest = findRestConfig();
    const url = rest ? null : findConnectionString();
    kv = rest ? new UpstashKV(new Redis(rest)) : url ? new NodeRedisKV(url) : null;
  }
  return kv;
}

// Teacher accounts must be stored in the shared database: on Vercel each page
// and API route can run on a different server, so memory isn't shared.
export function sharedStorageMissing(): boolean {
  return process.env.NODE_ENV === "production" && !getKV() && !process.env.MMA_ALLOW_MEMORY_STORE;
}
