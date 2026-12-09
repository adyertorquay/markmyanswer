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

class NodeRedisKV implements KV {
  private ready: Promise<NodeRedis> | null = null;
  constructor(private url: string) {}

  // Connect once per server instance, and reconnect if the connection drops.
  private client(): Promise<NodeRedis> {
    if (!this.ready) {
      const client = createClient({ url: this.url, socket: { connectTimeout: 5000 } });
      client.on("error", (err) => console.error("Redis error", err));
      this.ready = client.connect().then(() => client as NodeRedis);
      this.ready.catch(() => {
        this.ready = null;
      });
    }
    return this.ready;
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
    return this.parse<T>(await (await this.client()).get(key));
  }
  async set(key: string, value: unknown, options: { ex?: number; nx?: boolean } = {}) {
    const result = await (await this.client()).set(key, JSON.stringify(value), {
      ...(options.ex ? { EX: options.ex } : {}),
      ...(options.nx ? { NX: true as const } : {}),
    });
    return result === "OK";
  }
  async hget<T>(key: string, field: string) {
    return this.parse<T>(await (await this.client()).hGet(key, field));
  }
  async hset(key: string, field: string, value: unknown) {
    await (await this.client()).hSet(key, field, JSON.stringify(value));
  }
  async hgetall<T>(key: string) {
    const raw = await (await this.client()).hGetAll(key);
    return Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, this.parse<T>(v) as T]));
  }
  async expire(key: string, seconds: number) {
    await (await this.client()).expire(key, seconds);
  }
  async incr(key: string, ttlSeconds: number) {
    const client = await this.client();
    const count = await client.incr(key);
    if (count === 1) await client.expire(key, ttlSeconds);
    return count;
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
