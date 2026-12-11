import { z } from "zod";
import { HIGHEST_NOTE, LOWEST_NOTE, noteName, parseNote } from "@/lib/notes";
import {
  CENTS_PER_SEMITONE,
  MAX_CENTS,
  RANGE_MARGIN_CENTS,
} from "@/lib/pitch/constants";

/**
 * Request body for POST /api/results (S1-5, issue #16). The practice page
 * (#19) imports this type to build its request.
 */
export type ResultRequest = {
  targetNote: string;
  detectedNote: string;
  cents: number;
  hit: boolean;
};

/** A validated result, with note names in one spelling (sharps). */
export type PracticeResultInput = ResultRequest;

/**
 * The note detector accepts frequencies up to RANGE_MARGIN_CENTS past the
 * instrument's range, so it can report one note below A4 or above F6.
 */
const DETECTOR_MARGIN_NOTES = Math.round(
  RANGE_MARGIN_CENTS / CENTS_PER_SEMITONE,
);

/** A note name such as "C5" or "Bb4", returned in sharp spelling ("A#4"). */
function noteNameSchema(margin: number) {
  return z.string().transform((text, ctx) => {
    const parsed = parseNote(text);
    if (parsed.ok) return noteName(parsed.value);
    if (
      parsed.reason === "out-of-range" &&
      parsed.note >= LOWEST_NOTE - margin &&
      parsed.note <= HIGHEST_NOTE + margin
    ) {
      return noteName(parsed.note);
    }
    ctx.addIssue({ code: "custom", message: parsed.error });
    return z.NEVER;
  });
}

/**
 * Validation schema for the request body (S1-5 AC2, OWASP A05). Strict:
 * unknown fields, including a userId, are rejected (S1-5 AC3).
 */
export const resultRequestSchema = z.strictObject({
  targetNote: noteNameSchema(0),
  detectedNote: noteNameSchema(DETECTOR_MARGIN_NOTES),
  cents: z.number().min(-MAX_CENTS).max(MAX_CENTS),
  hit: z.boolean(),
}) satisfies z.ZodType<PracticeResultInput, ResultRequest>;

export type ParseResultBody =
  { ok: true; value: PracticeResultInput } | { ok: false; error: string };

/** Validates an untrusted request body. */
export function parseResultBody(input: unknown): ParseResultBody {
  const parsed = resultRequestSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: z.prettifyError(parsed.error) };
  }
  return { ok: true, value: parsed.data };
}

/** Saves one result for a user. The Prisma version is in @/lib/db. */
export type ResultStore = {
  create(userId: string, result: PracticeResultInput): Promise<void>;
};

export type PostResultResponse =
  | { status: 201; body: { ok: true } }
  | { status: 400 | 401; body: { error: string } };

/**
 * Handles POST /api/results. `userId` must come from the server session,
 * never from the request (S1-5 AC3, OWASP A01).
 */
export async function postResult(input: {
  userId: string | null;
  body: unknown;
  store: ResultStore;
}): Promise<PostResultResponse> {
  if (input.userId === null) {
    return { status: 401, body: { error: "Sign in to save results." } };
  }
  const parsed = parseResultBody(input.body);
  if (!parsed.ok) return { status: 400, body: { error: parsed.error } };
  await input.store.create(input.userId, parsed.value);
  return { status: 201, body: { ok: true } };
}
