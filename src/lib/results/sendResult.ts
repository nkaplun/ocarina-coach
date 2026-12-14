import type { Note } from "@/lib/notes";

/**
 * The check for S1-8 AC5: no result is sent until #16 (POST /api/results,
 * PR #27) is on main and the stored note format (names or MIDI numbers) is
 * decided. Turn it on in the PR that does both.
 */
export const SAVE_RESULTS_ENABLED = false;

/**
 * Body for POST /api/results. Same shape as ResultRequest in #16; import
 * that type from @/lib/results/result once it is on main.
 */
export type ResultRequest = {
  targetNote: string;
  detectedNote: string;
  cents: number;
  hit: boolean;
};

export type SaveOutcome =
  | { ok: true }
  | {
      ok: false;
      reason: "signed-out" | "rejected" | "unavailable" | "network";
    };

/** Builds the request for one hit. The only place the note format lives. */
export function toResultRequest(
  target: Note,
  played: Note,
  cents: number,
): ResultRequest {
  void target;
  void played;
  void cents;
  throw new Error("not implemented");
}

/** Sends one result. Never throws: failures come back as an outcome. */
export async function sendResult(
  request: ResultRequest,
  fetchFn: typeof fetch = fetch,
): Promise<SaveOutcome> {
  void request;
  void fetchFn;
  throw new Error("not implemented");
}
