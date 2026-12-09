import * as z from "zod/v4";
import { getLimiter, identifyVisitor } from "@/lib/ratelimit";
import { passwordMatches, signInTeacher, signOutTeacher, teacherModeEnabled } from "@/lib/teacher";

const BodySchema = z.object({ password: z.string().max(200) });

export async function POST(request: Request) {
  if (!teacherModeEnabled()) {
    return Response.json({ error: "Teacher mode isn't switched on yet." }, { status: 503 });
  }
  let body: z.infer<typeof BodySchema>;
  try {
    body = BodySchema.parse(await request.json());
  } catch {
    return Response.json({ error: "Please type the teacher password." }, { status: 400 });
  }

  const { network } = identifyVisitor(request.headers, undefined).visitor;
  if (!(await getLimiter().checkTeacherLogin(network))) {
    return Response.json({ error: "Too many tries. Please wait an hour and try again." }, { status: 429 });
  }
  if (!passwordMatches(body.password)) {
    return Response.json({ error: "That password isn't right." }, { status: 401 });
  }
  await signInTeacher();
  return Response.json({ ok: true });
}

export async function DELETE() {
  await signOutTeacher();
  return Response.json({ ok: true });
}
