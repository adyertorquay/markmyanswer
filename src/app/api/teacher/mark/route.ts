import Anthropic from "@anthropic-ai/sdk";
import * as z from "zod/v4";
import { feedbackKey, getFeedbackCache, normalise } from "@/lib/feedbackCache";
import { markAnswer, MarkingRefusedError, protectRedraft, type MarkRequest } from "@/lib/marker";
import { getPracticeQuestion } from "@/lib/questions";
import { getLimiter } from "@/lib/ratelimit";
import { getQuestionType, LIMITS } from "@/lib/spec";
import { currentTeacher, STUDENT_CODE } from "@/lib/teacher";
import { getTeacherStore, type StoredAttempt } from "@/lib/teacherStore";
import { NoAnswerFoundError, PHOTO_TYPES, transcribeAnswer } from "@/lib/transcribe";

// Reading the photo and marking it can each take up to ~20 seconds.
export const maxDuration = 120;

const BodySchema = z.object({
  code: z.string().regex(STUDENT_CODE),
  // A practice question from the site, or the teacher's own question (read
  // from a photo and kept on their phone), sent in full each time.
  questionId: z.string().max(100).optional(),
  custom: z
    .object({
      id: z.string().regex(/^c-[a-z0-9-]{8,40}$/),
      question: z.string().trim().min(5).max(LIMITS.question),
      context: z.string().max(LIMITS.context).optional(),
      type: z.string(),
      marks: z.number().int().min(1).max(12),
    })
    .optional(),
  // Either a photo of the answer, or (to fix a misread word) the corrected text.
  photo: z.object({ mediaType: z.enum(PHOTO_TYPES), data: z.string().min(100).max(4_000_000) }).optional(),
  answer: z.string().trim().min(1).max(LIMITS.answer).optional(),
  // true when the teacher has corrected the text of the last attempt: it
  // replaces that attempt instead of counting as a redraft.
  correction: z.boolean().optional(),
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
    return error(400, "That didn't work. Please scan the QR code and take the photo again.");
  }
  if (!body.photo && !body.answer) return error(400, "Please take a photo of the answer.");

  const question = body.custom
    ? { ...body.custom, markScheme: undefined }
    : body.questionId
      ? getPracticeQuestion(body.questionId)
      : undefined;
  const type = question && getQuestionType(question.type);
  if (!question || !type) return error(400, "Please choose a question.");
  if (!type.marks.includes(question.marks)) {
    return error(400, `${type.label} questions are worth ${type.marks.join(" or ")} marks.`);
  }

  const limit = await getLimiter().checkTeacher(teacher);
  if (!limit.ok) {
    const messages = {
      burst: "That's a lot of marking in one minute. Wait a moment, then try again.",
      daily: "Teacher mode has used today's marks. Please try again tomorrow.",
      photos: "Teacher mode has used today's marks. Please try again tomorrow.",
      network: "Teacher mode has used today's marks. Please try again tomorrow.",
      global: "MarkMyAnswer is very busy today and has reached its daily limit. Please try again tomorrow.",
    };
    return error(429, messages[limit.reason]);
  }

  try {
    const answer = body.photo
      ? (await transcribeAnswer(body.photo.data, body.photo.mediaType)).slice(0, LIMITS.answer)
      : body.answer!;

    const store = getTeacherStore();
    const history = await store.attempts(teacher, body.code, question.id);
    if (body.correction) history.pop();
    const previous = history.at(-1);

    const markRequest: MarkRequest = {
      question: question.question,
      context: question.context,
      marks: question.marks,
      type,
      answer,
      markScheme: question.markScheme,
    };

    // Same answer, same mark, as on the student page.
    const cache = getFeedbackCache();
    const cacheKey = feedbackKey(markRequest);
    if (previous && normalise(previous.answer) !== normalise(answer)) {
      markRequest.previous = { answer: previous.answer, feedback: previous.feedback };
    }
    let feedback = await cache.get(cacheKey).catch(() => null);
    if (feedback) {
      feedback = protectRedraft(
        { ...feedback, since_last_attempt: null, previous_attempt_check: null },
        answer,
        markRequest.previous,
      );
    } else {
      feedback = await markAnswer(markRequest);
      await cache.set(cacheKey, feedback).catch((err) => console.error("Caching feedback failed", err));
    }

    const attempt: StoredAttempt = { answer, feedback, at: new Date().toISOString() };
    const attempts = [...history, attempt];
    await store.save(teacher, body.code, question.id, attempts);

    return Response.json({
      answer,
      feedback,
      marks: attempts.map((a) => a.feedback.mark),
      remainingToday: limit.remainingToday,
    });
  } catch (err) {
    if (err instanceof NoAnswerFoundError) {
      return error(422, "No handwriting found in that photo. Try again with the page flat, in good light, and filling the screen.");
    }
    if (err instanceof MarkingRefusedError) {
      return error(422, "Sorry, that answer couldn't be marked. Check the photo shows the answer to this question.");
    }
    if (err instanceof Anthropic.RateLimitError || err instanceof Anthropic.InternalServerError) {
      return error(503, "The marker is busy right now. Please try again in a moment.");
    }
    console.error("Teacher marking failed", err);
    return error(500, "Something went wrong while marking. Please try again.");
  }
}
