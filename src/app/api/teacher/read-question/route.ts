import Anthropic from "@anthropic-ai/sdk";
import * as z from "zod/v4";
import { getLimiter } from "@/lib/ratelimit";
import { readQuestion } from "@/lib/readQuestion";
import { currentTeacher } from "@/lib/teacher";
import { PHOTO_TYPES } from "@/lib/transcribe";

export const maxDuration = 60;

// Up to three photos (question page and case study pages). The browser
// shrinks each one, and the total stays under Vercel's 4.5 MB request limit.
const BodySchema = z.object({
  photos: z
    .array(z.object({ mediaType: z.enum(PHOTO_TYPES), data: z.string().min(100).max(1_400_000) }))
    .min(1)
    .max(3),
});

function error(status: number, message: string) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const teacher = await currentTeacher();
  if (!teacher) return error(401, "Please sign in again.");
  let body: z.infer<typeof BodySchema>;
  try {
    body = BodySchema.parse(await request.json());
  } catch {
    return error(400, "Those photos couldn't be read. Please try again with up to three photos.");
  }

  const limit = await getLimiter().checkTeacher(teacher);
  if (!limit.ok) {
    return error(429, limit.reason === "burst" ? "Wait a moment, then try again." : "Teacher mode has used today's marks. Please try again tomorrow.");
  }

  try {
    const question = await readQuestion(body.photos);
    if (!question) return error(422, "No question found in those photos. Try again with the page flat, in good light, and filling the screen.");
    return Response.json({ question });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError || err instanceof Anthropic.InternalServerError) {
      return error(503, "The marker is busy right now. Please try again in a moment.");
    }
    console.error("Reading question failed", err);
    return error(500, "Something went wrong reading the question. Please try again, or type it in.");
  }
}
