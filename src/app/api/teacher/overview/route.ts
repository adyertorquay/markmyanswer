import * as z from "zod/v4";
import { currentTeacher, STUDENT_CODE, databaseError } from "@/lib/teacher";
import { getTeacherStore } from "@/lib/teacherStore";

const BodySchema = z.object({ codes: z.array(z.string().regex(STUDENT_CODE)).max(200) });

// Marks only (no answers) for every student code in one class.
async function handlePOST(request: Request) {
  const teacher = await currentTeacher();
  if (!teacher) return Response.json({ error: "Please sign in again." }, { status: 401 });
  let body: z.infer<typeof BodySchema>;
  try {
    body = BodySchema.parse(await request.json());
  } catch {
    return Response.json({ error: "That class list couldn't be read." }, { status: 400 });
  }

  const store = getTeacherStore();
  const students = await Promise.all(
    body.codes.map(async (code) => {
      const all = await store.all(teacher, code);
      const questions = Object.fromEntries(
        Object.entries(all).map(([questionId, attempts]) => [
          questionId,
          { marks: attempts.map((a) => a.feedback.mark), max: attempts.at(-1)?.feedback.max_mark ?? 0, last: attempts.at(-1)?.at },
        ]),
      );
      return [code, questions] as const;
    }),
  );
  return Response.json({ students: Object.fromEntries(students) });
}

export async function POST(request: Request) {
  try {
    return await handlePOST(request);
  } catch (err) {
    return databaseError(err);
  }
}
