import type { Redis } from "@upstash/redis";
import { getRedis } from "./redis";
import type { Feedback } from "./marker";

// Teacher mode keeps, per teacher account:
//   - each student's attempts at each question, keyed by the anonymous code
//     on their QR sticker;
//   - the teacher's class lists and own questions, as one encrypted blob.
//     It is encrypted in the browser with a key made from the teacher's
//     password, so the server never sees student names.
export interface StoredAttempt {
  answer: string;
  feedback: Feedback;
  at: string;
}

export interface TeacherUser {
  salt: string;
  hash: string;
  // Salt for the browser's encryption key (not secret).
  encSalt: string;
  createdAt: string;
}

export interface Vault {
  iv: string;
  data: string;
  updatedAt: string;
}

const KEEP_ATTEMPTS = 6;
// Deleted a year after the student's last marked answer.
const TTL_SECONDS = 60 * 60 * 24 * 365;

interface TeacherStore {
  attempts(teacher: string, code: string, questionId: string): Promise<StoredAttempt[]>;
  save(teacher: string, code: string, questionId: string, attempts: StoredAttempt[]): Promise<void>;
  all(teacher: string, code: string): Promise<Record<string, StoredAttempt[]>>;
  user(username: string): Promise<TeacherUser | null>;
  createUser(username: string, user: TeacherUser): Promise<boolean>;
  updateUser(username: string, user: TeacherUser): Promise<void>;
  vault(username: string): Promise<Vault | null>;
  saveVault(username: string, vault: Vault): Promise<void>;
}

const attemptsKey = (teacher: string, code: string) => `mma:teacher:attempts:${teacher}:${code}`;
// Before accounts, attempts were stored without a teacher name.
const legacyKey = (code: string) => `mma:teacher:attempts:${code}`;

class UpstashStore implements TeacherStore {
  constructor(private redis: Redis) {}

  async attempts(teacher: string, code: string, questionId: string) {
    return (
      (await this.redis.hget<StoredAttempt[]>(attemptsKey(teacher, code), questionId)) ??
      (await this.redis.hget<StoredAttempt[]>(legacyKey(code), questionId)) ??
      []
    );
  }

  async save(teacher: string, code: string, questionId: string, attempts: StoredAttempt[]) {
    const key = attemptsKey(teacher, code);
    await this.redis.hset(key, { [questionId]: attempts.slice(-KEEP_ATTEMPTS) });
    await this.redis.expire(key, TTL_SECONDS);
  }

  async all(teacher: string, code: string) {
    const legacy = (await this.redis.hgetall<Record<string, StoredAttempt[]>>(legacyKey(code))) ?? {};
    const own = (await this.redis.hgetall<Record<string, StoredAttempt[]>>(attemptsKey(teacher, code))) ?? {};
    return { ...legacy, ...own };
  }

  user(username: string) {
    return this.redis.get<TeacherUser>(`mma:teacher:user:${username}`);
  }

  async createUser(username: string, user: TeacherUser) {
    return (await this.redis.set(`mma:teacher:user:${username}`, user, { nx: true })) === "OK";
  }

  async updateUser(username: string, user: TeacherUser) {
    await this.redis.set(`mma:teacher:user:${username}`, user);
  }

  vault(username: string) {
    return this.redis.get<Vault>(`mma:teacher:vault:${username}`);
  }

  async saveVault(username: string, vault: Vault) {
    await this.redis.set(`mma:teacher:vault:${username}`, vault);
  }
}

// Local development only.
class MemoryStore implements TeacherStore {
  private data = new Map<string, Record<string, StoredAttempt[]>>();
  private users = new Map<string, TeacherUser>();
  private vaults = new Map<string, Vault>();

  async attempts(teacher: string, code: string, questionId: string) {
    return this.data.get(attemptsKey(teacher, code))?.[questionId] ?? [];
  }

  async save(teacher: string, code: string, questionId: string, attempts: StoredAttempt[]) {
    const key = attemptsKey(teacher, code);
    this.data.set(key, { ...this.data.get(key), [questionId]: attempts.slice(-KEEP_ATTEMPTS) });
  }

  async all(teacher: string, code: string) {
    return this.data.get(attemptsKey(teacher, code)) ?? {};
  }

  async user(username: string) {
    return this.users.get(username) ?? null;
  }

  async createUser(username: string, user: TeacherUser) {
    if (this.users.has(username)) return false;
    this.users.set(username, user);
    return true;
  }

  async updateUser(username: string, user: TeacherUser) {
    this.users.set(username, user);
  }

  async vault(username: string) {
    return this.vaults.get(username) ?? null;
  }

  async saveVault(username: string, vault: Vault) {
    this.vaults.set(username, vault);
  }
}

// Kept on globalThis so pages and API routes share one in-memory store in
// local development (they can be bundled separately).
const holder = globalThis as unknown as { __mmaTeacherStore?: TeacherStore };

export function getTeacherStore(): TeacherStore {
  let store = holder.__mmaTeacherStore;
  if (!store) {
    const redis = getRedis();
    store = redis ? new UpstashStore(redis) : new MemoryStore();
    holder.__mmaTeacherStore = store;
  }
  return store;
}
