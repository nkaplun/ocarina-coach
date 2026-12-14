import { IN_TUNE_CENTS, MAX_CENTS } from "@/lib/pitch/constants";
import type { TuningStatus } from "@/lib/pitch/tuning";

type TuningMeterProps = { cents: number | null; status: TuningStatus | null };

const STATUS_LABEL: Record<TuningStatus, string> = {
  flat: "Flat",
  "in tune": "In tune",
  sharp: "Sharp",
};

/** The flat end of the meter (-50 cents). */
const MIN_CENTS = -MAX_CENTS;

/** Where a cents value sits on the meter: 0% is -50 cents, 100% is +50. */
function percentAt(cents: number): number {
  const clamped = Math.min(MAX_CENTS, Math.max(MIN_CENTS, cents));
  return ((clamped - MIN_CENTS) / (MAX_CENTS - MIN_CENTS)) * 100;
}

/** Flat / in tune / sharp meter, -50..+50 cents (F3 AC3). */
export function TuningMeter({ cents, status }: TuningMeterProps) {
  const hasReading = cents !== null && status !== null;
  // `|| 0` turns -0 into 0, so a tiny flat reading shows "0 cents".
  const rounded = hasReading ? Math.round(cents) || 0 : 0;
  const text = hasReading
    ? `${STATUS_LABEL[status]} (${rounded > 0 ? "+" : ""}${rounded} cents)`
    : "No note";

  return (
    <div className="flex w-full flex-col gap-2">
      <div
        role="meter"
        aria-label="Tuning"
        aria-valuemin={MIN_CENTS}
        aria-valuemax={MAX_CENTS}
        aria-valuenow={rounded}
        aria-valuetext={text}
        className="relative h-4 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
      >
        {/* The in-tune band, ±IN_TUNE_CENTS around the centre. */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 bg-green-300 dark:bg-green-800"
          style={{
            left: `${percentAt(-IN_TUNE_CENTS)}%`,
            right: `${100 - percentAt(IN_TUNE_CENTS)}%`,
          }}
        />
        {hasReading && (
          <div
            data-needle
            aria-hidden="true"
            className="absolute inset-y-0 w-1.5 -translate-x-1/2 rounded bg-zinc-900 dark:bg-zinc-100"
            style={{ left: `${percentAt(cents)}%` }}
          />
        )}
      </div>
      <div
        aria-hidden="true"
        className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400"
      >
        <span>Flat</span>
        <span>In tune</span>
        <span>Sharp</span>
      </div>
      <p className="text-lg font-medium">{text}</p>
    </div>
  );
}
