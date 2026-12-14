import type { TuningStatus } from "@/lib/pitch/tuning";

type TuningMeterProps = { cents: number | null; status: TuningStatus | null };

/** Flat / in tune / sharp meter, -50..+50 cents (F3 AC3). */
export function TuningMeter(props: TuningMeterProps) {
  void props;
  return null;
}
