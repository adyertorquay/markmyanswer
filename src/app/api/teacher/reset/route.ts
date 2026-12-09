import { randomBytes } from "node:crypto";
import * as z from "zod/v4";
import { sharedStorageMissing } from "@/lib/redis";
import { getLimiter, identifyVisitor } from "@/lib/ratelimit";
import { hashPassword, MIN_PASSWORD, normaliseUsername, signInTeacher, signUpCodeMatches, teacherModeEnabled, databaseError } from "@/lib/teacher";
import { getTeacherStore } from "@/lib/teacherStore";

const BodySchema = z.object({
  code: z.string().max(200),
  username: z.string().max(64),
  password: z.string().max(200),
});

// Forgotten password: set a new one with the school sign-up code. The saved
// class lists were locked with the old password, so the browser re-locks them
// with the new one if this device still has the old key, otherwise they are
// cleared and can be imported again.
async function handlePOST(request: Request) {
  if (!teacherModeEnabled()) {
    return Response.json({ error: "Teacher mode isn't switched on yet." }, { status: 503 });
  }
  if (sharedStorageMissing()) {
    return Response.json({ error: "Teacher accounts need the Upstash database, which isn't connected to this site. Please check Vercel → Storage." }, { status: 503 });
  }
  let body: z.infer<typeof BodySchema>;
  try {
    body = BodySchema.parse(await request.json());
  } catch {
    return Response.json({ error: "Please fill in every box." }, { status: 400 });
  }

  const { network } = identifyVisitor(request.headers, undefined).visitor;
  if (!(await getLimiter().checkTeacherLogin(network))) {
    return Response.json({ error: "Too many tries. Please wait an hour and try again." }, { status: 429 });
  }
  if (!signUpCodeMatches(body.code)) {
    return Response.json({ error: "That sign-up code isn't right." }, { status: 401 });
  }
  const username = normaliseUsername(body.username);
  const store = getTeacherStore();
  const user = await store.user(username);
  if (!user) return Response.json({ error: "There's no account with that username." }, { status: 404 });
  if (body.password.length < MIN_PASSWORD) {
    return Response.json({ error: `Please choose a password of at least ${MIN_PASSWORD} characters.` }, { status: 400 });
  }

  const encSalt = randomBytes(16).toString("base64");
  await store.updateUser(username, { ...user, ...(await hashPassword(body.password)), encSalt });
  await signInTeacher(username);
  return Response.json({ username, encSalt });
}

export async function POST(request: Request) {
  try {
    return await handlePOST(request);
  } catch (err) {
    return databaseError(err);
  }
}
