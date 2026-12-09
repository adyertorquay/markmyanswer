import { Redis } from "@upstash/redis";
import type { Feedback } from "./marker";

// Teacher mode keeps each student's attempts at each question, keyed by the
// anonymous code on their QR sticker. No names are ever sent to the server:
// the list matching codes to names stays on the teacher's phone.
export interface StoredAttempt {
  answer: string;
  feedback: Feedback;
  at: string;
}

const KEEP_ATTEMPTS = 6;
// Deleted a year after the student's last marked answer.
const TTL_SECONDS = 60 * 60 * 24 * 365;

interface TeacherStore {
  attempts(code: string, questionId: string): Promise<StoredAttempt[]>;
  save(code: string, questionId: string, attempts: StoredAttempt[]): Promise<void>;
  all(code: string): Promise<Record<string, StoredAttempt[]>>;
}

const key = (code: string) => `mma:teacher:attempts:${code}`;

class UpstashStore implements TeacherStore {
  constructor(private redis: Redis) {}

  async attempts(code: string, questionId: string) {
    return (await this.redis.hget<StoredAttempt[]>(key(code), questionId)) ?? [];
  }

  async save(code: string, questionId: string, attempts: StoredAttempt[]) {
    await this.redis.hset(key(code), { [questionId]: attempts.slice(-KEEP_ATTEMPTS) });
    await this.redis.expire(key(code), TTL_SECONDS);
  }

  async all(code: string) {
    return (await this.redis.hgetall<Record<string, StoredAttempt[]>>(key(code))) ?? {};
  }
}

// Local development only.
class MemoryStore implements TeacherStore {
  private data = new Map<string, Record<string, StoredAttempt[]>>();

  async attempts(code: string, questionId: string) {
    return this.data.get(code)?.[questionId] ?? [];
  }

  async save(code: string, questionId: string, attempts: StoredAttempt[]) {
    this.data.set(code, { ...this.data.get(code), [questionId]: attempts.slice(-KEEP_ATTEMPTS) });
  }

  async all(code: string) {
    return this.data.get(code) ?? {};
  }
}

let store: TeacherStore | null = null;

export function getTeacherStore(): TeacherStore {
  if (!store) {
    const env = process.env;
    const hasUpstash =
      (env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL) &&
      (env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN);
    store = hasUpstash ? new UpstashStore(Redis.fromEnv()) : new MemoryStore();
  }
  return store;
}
