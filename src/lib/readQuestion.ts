import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import * as z from "zod/v4";
import { MODEL } from "./marker";
import { LIMITS, QUESTION_TYPES, type QuestionType } from "./spec";
import type { PhotoType } from "./transcribe";

// Teacher mode: read an exam question (and its case study, if any) from
// photos of a worksheet, textbook or exercise book, so answers to it can be
// marked even though it isn't one of the site's practice questions.
const QuestionSchema = z.object({
  found: z.boolean().describe("False if no exam-style question can be read in the photos."),
  question: z.string().describe("The question exactly as printed or written, without the mark tariff in brackets."),
  context: z
    .string()
    .describe("Any case study or extract the question is based on, exactly as written, keeping paragraph breaks. Empty if there is none."),
  marks: z.number().int().nullable().describe("The mark tariff, e.g. 9 from '(9)', or null if it isn't shown."),
  type: z
    .enum(QUESTION_TYPES.map((t) => t.type) as [QuestionType, ...QuestionType[]])
    .describe("The Edexcel GCSE Business question type, from the command word and tariff."),
});

export type ReadQuestion = z.infer<typeof QuestionSchema>;

const PROMPT = `These photos show an Edexcel GCSE Business (1BS0) exam-style question, and possibly the case study it is based on. The photos may be of a worksheet, a textbook, a screen or a student's exercise book.

Copy out the question and any case study exactly as written. Do not correct, summarise or add anything. Ignore students' handwritten answers, page numbers, and anything that isn't the question or its case study. If several questions are shown, use the one that is most clearly the main question and say nothing about the others.

Question types: ${QUESTION_TYPES.map((t) => `${t.type} = ${t.label} (${t.marks.join("/")} marks)`).join("; ")}.`;

let client: Anthropic | null = null;

export async function readQuestion(photos: { data: string; mediaType: PhotoType }[]): Promise<ReadQuestion | null> {
  client ??= new Anthropic();
  const response = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 8000,
    output_config: { effort: "low", format: betaZodOutputFormat(QuestionSchema) },
    messages: [
      {
        role: "user",
        content: [
          ...photos.map((p) => ({ type: "image" as const, source: { type: "base64" as const, media_type: p.mediaType, data: p.data } })),
          { type: "text" as const, text: PROMPT },
        ],
      },
    ],
  });
  const out = response.parsed_output;
  if (!out || !out.found || !out.question.trim()) return null;
  return {
    ...out,
    question: out.question.trim().slice(0, LIMITS.question),
    context: out.context.trim().slice(0, LIMITS.context),
  };
}
