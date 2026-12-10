import * as z from "zod/v4";
import { currentTeacher, databaseError } from "@/lib/teacher";
import { getTeacherStore } from "@/lib/teacherStore";

// The teacher's class lists and own questions, encrypted in their browser.
// The server only ever stores and returns the encrypted text.
const BodySchema = z.object({
  iv: z.string().max(64),
  data: z.string().max(2_000_000),
});

async function handleGET() {
  const teacher = await currentTeacher();
  if (!teacher) return Response.json({ error: "Please sign in again." }, { status: 401 });
  return Response.json({ vault: await getTeacherStore().vault(teacher) });
}

async function handlePUT(request: Request) {
  const teacher = await currentTeacher();
  if (!teacher) return Response.json({ error: "Please sign in again." }, { status: 401 });
  let body: z.infer<typeof BodySchema>;
  try {
    body = BodySchema.parse(await request.json());
  } catch {
    return Response.json({ error: "Your classes couldn't be saved." }, { status: 400 });
  }
  const updatedAt = new Date().toISOString();
  await getTeacherStore().saveVault(teacher, { ...body, updatedAt });
  return Response.json({ updatedAt });
}

export async function GET() {
  try {
    return await handleGET();
  } catch (err) {
    return databaseError(err);
  }
}

export async function PUT(request: Request) {
  try {
    return await handlePUT(request);
  } catch (err) {
    return databaseError(err);
  }
}
