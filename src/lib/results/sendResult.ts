import { noteName } from "@/lib/notes";
import { MAX_CENTS } from "@/lib/pitch/constants";
import type { AttemptOutcome } from "@/lib/practice/attempt";

/** The results API from #16. */
const RESULTS_URL = "/api/results";

/**
 * Switch for S1-8 AC5. On since #16 (POST /api/results, PR #27) merged.
 * Notes are saved as text in sharp spelling (decided on PR #22).
 */
export const SAVE_RESULTS_ENABLED = true;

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

/** Builds the request for one attempt. The only place the note format lives. */
export function toResultRequest(outcome: AttemptOutcome): ResultRequest {
  const clamped = Math.min(MAX_CENTS, Math.max(-MAX_CENTS, outcome.cents));
  return {
    // Note names in sharp spelling, as #16 stores them today. If #16 moves
    // to MIDI numbers, change these two lines and their test.
    targetNote: noteName(outcome.target),
    detectedNote: noteName(outcome.played),
    // `|| 0` turns -0 into 0.
    cents: Math.round(clamped * 10) / 10 || 0,
    hit: outcome.hit,
  };
}

/** Sends one result. Never throws: failures come back as an outcome. */
export async function sendResult(
  request: ResultRequest,
  fetchFn: typeof fetch = fetch,
): Promise<SaveOutcome> {
  let response: Response;
  try {
    response = await fetchFn(RESULTS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
  } catch {
    return { ok: false, reason: "network" };
  }
  if (response.ok) return { ok: true };
  if (response.status === 401) return { ok: false, reason: "signed-out" };
  if (response.status === 400) return { ok: false, reason: "rejected" };
  return { ok: false, reason: "unavailable" };
}
