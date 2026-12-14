import type { NeuroCallEvaluationResult, RiskTier } from '../types';
import { RiskBadge, SimulatedDataBadge } from './StatusBadge';

const TIER_STROKE: Record<RiskTier, string> = {
  Low: 'stroke-cyan-400',
  Medium: 'stroke-blue-500',
  High: 'stroke-amber-400',
  Critical: 'stroke-rose-500',
};

const TIER_TEXT: Record<RiskTier, string> = {
  Low: 'text-cyan-300',
  Medium: 'text-blue-400',
  High: 'text-amber-300',
  Critical: 'text-rose-400',
};

const TIER_BAR: Record<RiskTier, string> = {
  Low: 'bg-cyan-400',
  Medium: 'bg-blue-500',
  High: 'bg-amber-400',
  Critical: 'bg-rose-500',
};

export function NeuroCallRiskGauge({
  evaluation,
}: {
  evaluation: NeuroCallEvaluationResult;
}) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (evaluation.overallScore / 100) * circumference;

  return (
    <section className="rounded-xl border border-vg-border bg-vg-panel p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-vg-text">
              Simulated Risk Classification
            </h2>
            <SimulatedDataBadge label="Simulated Signal" />
          </div>
          <p className="mt-1 text-xs text-vg-muted">
            Composite score computed locally from your adjustable simulated detection signals.
          </p>
        </div>
        <RiskBadge tier={evaluation.riskTier} score={evaluation.overallScore} />
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-12 sm:items-center">
        {/* Radial SVG gauge */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-vg-border bg-vg-card p-4 sm:col-span-5">
          <div className="relative h-36 w-36">
            <svg viewBox="0 0 132 132" className="h-full w-full -rotate-90">
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="10"
                className="text-vg-input"
              />
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className={`transition-all duration-300 ${TIER_STROKE[evaluation.riskTier]}`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                className={`font-mono text-3xl font-bold tabular-nums ${
                  TIER_TEXT[evaluation.riskTier]
                }`}
              >
                {evaluation.overallScore}
              </span>
              <span className="text-[11px] font-medium text-vg-muted">of 100 (Sim)</span>
            </div>
          </div>

          {/* Threshold legend */}
          <div className="mt-3 grid w-full grid-cols-4 gap-1 text-center text-[10px]">
            <div className="rounded border border-vg-border bg-vg-input py-1 text-cyan-300">
              0–34 Low
            </div>
            <div className="rounded border border-vg-border bg-vg-input py-1 text-blue-300">
              35–64 Med
            </div>
            <div className="rounded border border-vg-border bg-vg-input py-1 text-amber-300">
              65–84 High
            </div>
            <div className="rounded border border-vg-border bg-vg-input py-1 text-rose-300">
              85+ Crit
            </div>
          </div>
        </div>

        {/* Weighted Signal Contributions */}
        <div className="space-y-3 sm:col-span-7">
          {evaluation.signalBreakdown.map((sig) => (
            <div
              key={sig.key}
              className="rounded-lg border border-vg-border bg-vg-card px-3.5 py-2.5"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-medium text-vg-text">{sig.label}</span>
                <span className="shrink-0 font-mono text-[11px] text-vg-cyan tabular-nums">
                  {sig.rawValue}% × {sig.weightPct}% = +{sig.weightedPoints}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-vg-input">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${TIER_BAR[sig.severity]}`}
                  style={{ width: `${Math.max(2, sig.rawValue)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommended triage & control reminder */}
      <div className="mt-4 rounded-lg border border-vg-border bg-vg-card p-3.5">
        <p className="text-[11px] font-semibold tracking-wider text-vg-cyan uppercase">
          Simulated Triage Guidance
        </p>
        <p className="mt-1 text-xs text-vg-text">{evaluation.recommendedTriage}</p>
        <p className="mt-1.5 text-[11px] text-vg-muted">{evaluation.mandatoryControlNote}</p>
      </div>
    </section>
  );
}
