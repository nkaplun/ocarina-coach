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

export type ParseResultBody =
  { ok: true; value: PracticeResultInput } | { ok: false; error: string };

/** Validates an untrusted request body. */
export function parseResultBody(input: unknown): ParseResultBody {
  void input;
  throw new Error("not implemented");
}
