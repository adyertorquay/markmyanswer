import * as z from "zod/v4";
import { sharedStorageMissing } from "@/lib/redis";
import { getLimiter, identifyVisitor } from "@/lib/ratelimit";
import { normaliseUsername, signInTeacher, signOutTeacher, teacherModeEnabled, verifyPassword, databaseError } from "@/lib/teacher";
import { getTeacherStore } from "@/lib/teacherStore";

const BodySchema = z.object({ username: z.string().max(64), password: z.string().max(200) });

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
    return Response.json({ error: "Please type your username and password." }, { status: 400 });
  }

  const { network } = identifyVisitor(request.headers, undefined).visitor;
  if (!(await getLimiter().checkTeacherLogin(network))) {
    return Response.json({ error: "Too many tries. Please wait an hour and try again." }, { status: 429 });
  }
  const username = normaliseUsername(body.username);
  const user = await getTeacherStore().user(username);
  if (!user || !(await verifyPassword(body.password, user.salt, user.hash))) {
    return Response.json({ error: "That username or password isn't right." }, { status: 401 });
  }
  await signInTeacher(username);
  return Response.json({ username, encSalt: user.encSalt });
}

export async function DELETE() {
  await signOutTeacher();
  return Response.json({ ok: true });
}

export async function POST(request: Request) {
  try {
    return await handlePOST(request);
  } catch (err) {
    return databaseError(err);
  }
}
