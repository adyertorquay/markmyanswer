import { getKV, type KV } from "./redis";

// A simple fixed-window counter in the shared database.
class Window {
  constructor(private kv: KV, private prefix: string, private max: number, private seconds: number) {}

  async limit(id: string): Promise<{ success: boolean; remaining: number; reset: number }> {
    const ms = this.seconds * 1000;
    const window = Math.floor(Date.now() / ms);
    const count = await this.kv.incr(`${this.prefix}:${id}:${window}`, this.seconds + 60);
    return { success: count <= this.max, remaining: Math.max(0, this.max - count), reset: (window + 1) * ms };
  }
}

// Free service, so we cap spend in three ways:
//   - a short burst limit per visitor (stops scripts hammering the API)
//   - a daily limit per visitor (a browser, identified by an anonymous cookie)
//   - a daily limit per network, so clearing cookies can't get unlimited marks
//     (set high because a whole school shares one IP address)
//   - a global daily cap across everyone (a hard ceiling on the bill)
export const PER_VISITOR_PER_DAY = Number(process.env.LIMIT_PER_VISITOR_PER_DAY || 10);
export const PER_VISITOR_PER_MINUTE = Number(process.env.LIMIT_PER_VISITOR_PER_MINUTE || 4);
export const PER_NETWORK_PER_DAY = Number(process.env.LIMIT_PER_NETWORK_PER_DAY || 400);
export const PHOTOS_PER_VISITOR_PER_DAY = Number(process.env.LIMIT_PHOTOS_PER_VISITOR_PER_DAY || 10);
export const GLOBAL_PER_DAY = Number(process.env.LIMIT_GLOBAL_PER_DAY || 1500);
// Teacher mode (per teacher account): one mark there includes
// reading the photo. It skips the per-network cap, because the teacher is on
// the same school network as the students, but still counts globally.
export const TEACHER_PER_DAY = Number(process.env.LIMIT_TEACHER_PER_DAY || 300);
export const TEACHER_PER_MINUTE = Number(process.env.LIMIT_TEACHER_PER_MINUTE || 20);
// Wrong teacher passwords allowed per network per hour.
const TEACHER_LOGINS_PER_HOUR = 10;

export type LimitResult =
  | { ok: true; remainingToday: number }
  | { ok: false; reason: "burst" | "daily" | "photos" | "network" | "global"; retryAfterSeconds: number };

interface Limiter {
  check(visitor: Visitor): Promise<LimitResult>;
  // Reading a photo of handwriting has its own daily allowance, so it doesn't
  // use up marks, but still counts towards the network and global caps.
  checkPhoto(visitor: Visitor): Promise<LimitResult>;
  checkTeacher(teacher: string): Promise<LimitResult>;
  checkTeacherLogin(network: string): Promise<boolean>;
}

export interface Visitor {
  id: string;
  network: string;
}

class UpstashLimiter implements Limiter {
  private burst: Window;
  private daily: Window;
  private photos: Window;
  private network: Window;
  private global: Window;
  private teacherBurst: Window;
  private teacherDaily: Window;
  private teacherLogin: Window;

  constructor(redis: KV) {
    this.teacherBurst = new Window(redis, "mma:teacher-burst", TEACHER_PER_MINUTE, 60);
    this.teacherDaily = new Window(redis, "mma:teacher-daily", TEACHER_PER_DAY, 24 * 60 * 60);
    this.teacherLogin = new Window(redis, "mma:teacher-login", TEACHER_LOGINS_PER_HOUR, 60 * 60);
    this.burst = new Window(redis, "mma:burst", PER_VISITOR_PER_MINUTE, 60);
    this.daily = new Window(redis, "mma:daily", PER_VISITOR_PER_DAY, 24 * 60 * 60);
    this.photos = new Window(redis, "mma:photos", PHOTOS_PER_VISITOR_PER_DAY, 24 * 60 * 60);
    this.network = new Window(redis, "mma:network", PER_NETWORK_PER_DAY, 24 * 60 * 60);
    this.global = new Window(redis, "mma:global", GLOBAL_PER_DAY, 24 * 60 * 60);
  }

  check(visitor: Visitor) {
    return this.run(visitor, this.daily, "daily");
  }

  checkPhoto(visitor: Visitor) {
    return this.run(visitor, this.photos, "photos");
  }

  async checkTeacher(teacher: string): Promise<LimitResult> {
    const secs = (reset: number) => Math.max(1, Math.ceil((reset - Date.now()) / 1000));
    const burst = await this.teacherBurst.limit(teacher);
    if (!burst.success) return { ok: false, reason: "burst", retryAfterSeconds: secs(burst.reset) };
    const daily = await this.teacherDaily.limit(teacher);
    if (!daily.success) return { ok: false, reason: "daily", retryAfterSeconds: secs(daily.reset) };
    const global = await this.global.limit("all");
    if (!global.success) return { ok: false, reason: "global", retryAfterSeconds: secs(global.reset) };
    return { ok: true, remainingToday: daily.remaining };
  }

  async checkTeacherLogin(network: string) {
    return (await this.teacherLogin.limit(network)).success;
  }

  private async run(visitor: Visitor, allowance: Window, reason: "daily" | "photos"): Promise<LimitResult> {
    const secs = (reset: number) => Math.max(1, Math.ceil((reset - Date.now()) / 1000));
    const burst = await this.burst.limit(visitor.id);
    if (!burst.success) return { ok: false, reason: "burst", retryAfterSeconds: secs(burst.reset) };
    const daily = await allowance.limit(visitor.id);
    if (!daily.success) return { ok: false, reason, retryAfterSeconds: secs(daily.reset) };
    const network = await this.network.limit(visitor.network);
    if (!network.success) return { ok: false, reason: "network", retryAfterSeconds: secs(network.reset) };
    const global = await this.global.limit("all");
    if (!global.success) return { ok: false, reason: "global", retryAfterSeconds: secs(global.reset) };
    return { ok: true, remainingToday: daily.remaining };
  }
}

// Used in local development when Upstash isn't configured. Per-process only,
// so not suitable for production on serverless hosting.
class MemoryLimiter implements Limiter {
  private hits = new Map<string, number[]>();

  private count(key: string, windowMs: number, max: number): { ok: boolean; remaining: number; retryAfterSeconds: number } {
    const now = Date.now();
    const recent = (this.hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= max) {
      this.hits.set(key, recent);
      return { ok: false, remaining: 0, retryAfterSeconds: Math.ceil((recent[0] + windowMs - now) / 1000) };
    }
    recent.push(now);
    this.hits.set(key, recent);
    return { ok: true, remaining: max - recent.length, retryAfterSeconds: 0 };
  }

  async check(visitor: Visitor) {
    return this.run(visitor, "d", PER_VISITOR_PER_DAY, "daily");
  }

  async checkPhoto(visitor: Visitor) {
    return this.run(visitor, "p", PHOTOS_PER_VISITOR_PER_DAY, "photos");
  }

  async checkTeacher(teacher: string): Promise<LimitResult> {
    const day = 24 * 60 * 60 * 1000;
    const burst = this.count(`tb:${teacher}`, 60_000, TEACHER_PER_MINUTE);
    if (!burst.ok) return { ok: false, reason: "burst", retryAfterSeconds: burst.retryAfterSeconds };
    const daily = this.count(`td:${teacher}`, day, TEACHER_PER_DAY);
    if (!daily.ok) return { ok: false, reason: "daily", retryAfterSeconds: daily.retryAfterSeconds };
    const global = this.count("g", day, GLOBAL_PER_DAY);
    if (!global.ok) return { ok: false, reason: "global", retryAfterSeconds: global.retryAfterSeconds };
    return { ok: true, remainingToday: daily.remaining };
  }

  async checkTeacherLogin(network: string) {
    return this.count(`tl:${network}`, 60 * 60 * 1000, TEACHER_LOGINS_PER_HOUR).ok;
  }

  private run(visitor: Visitor, prefix: string, max: number, reason: "daily" | "photos"): LimitResult {
    const day = 24 * 60 * 60 * 1000;
    const burst = this.count(`b:${visitor.id}`, 60_000, PER_VISITOR_PER_MINUTE);
    if (!burst.ok) return { ok: false, reason: "burst", retryAfterSeconds: burst.retryAfterSeconds };
    const daily = this.count(`${prefix}:${visitor.id}`, day, max);
    if (!daily.ok) return { ok: false, reason, retryAfterSeconds: daily.retryAfterSeconds };
    const network = this.count(`n:${visitor.network}`, day, PER_NETWORK_PER_DAY);
    if (!network.ok) return { ok: false, reason: "network", retryAfterSeconds: network.retryAfterSeconds };
    const global = this.count("g", day, GLOBAL_PER_DAY);
    if (!global.ok) return { ok: false, reason: "global", retryAfterSeconds: global.retryAfterSeconds };
    return { ok: true, remainingToday: daily.remaining };
  }
}

// If the database can't be reached, keep the site working with per-server
// limits rather than blocking every student.
class FailSafeLimiter implements Limiter {
  constructor(private shared: Limiter, private fallback: Limiter) {}

  private async safely<T>(run: (l: Limiter) => Promise<T>): Promise<T> {
    try {
      return await run(this.shared);
    } catch (err) {
      console.error("Rate limit database unavailable, using memory", err);
      return run(this.fallback);
    }
  }

  check(visitor: Visitor) {
    return this.safely((l) => l.check(visitor));
  }
  checkPhoto(visitor: Visitor) {
    return this.safely((l) => l.checkPhoto(visitor));
  }
  checkTeacher(teacher: string) {
    return this.safely((l) => l.checkTeacher(teacher));
  }
  checkTeacherLogin(network: string) {
    return this.safely((l) => l.checkTeacherLogin(network));
  }
}

let limiter: Limiter | null = null;

export function getLimiter(): Limiter {
  if (!limiter) {
    const redis = getKV();
    limiter = redis ? new FailSafeLimiter(new UpstashLimiter(redis), new MemoryLimiter()) : new MemoryLimiter();
  }
  return limiter;
}

export const VISITOR_COOKIE = "mma_id";
const VISITOR_ID = /^[0-9a-f-]{36}$/;

// Schools put every student behind one IP address, so the per-visitor limits
// key on an anonymous random ID kept in a cookie, not on the IP.
export function identifyVisitor(headers: Headers, cookie: string | undefined): { visitor: Visitor; isNew: boolean } {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const network = forwarded || headers.get("x-real-ip") || "unknown";
  if (cookie && VISITOR_ID.test(cookie)) return { visitor: { id: cookie, network }, isNew: false };
  return { visitor: { id: crypto.randomUUID(), network }, isNew: true };
}
