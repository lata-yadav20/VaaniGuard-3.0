import { useState } from 'react';
import { formatInr, formatInrCompact } from '../utils/fraudLoss';
import { SimulatedDataBadge } from './StatusBadge';

interface ExposureComparisonChartProps {
  annualExposureInr: number;
  addressableExposureInr: number;
  preventedLossInr: number;
  solutionCostInr: number;
}

interface ComparisonSeriesItem {
  id: string;
  label: string;
  sublabel: string;
  amountInr: number;
  barClass: string;
  textClass: string;
}

export function ExposureComparisonChart({
  annualExposureInr,
  addressableExposureInr,
  preventedLossInr,
  solutionCostInr,
}: ExposureComparisonChartProps) {
  const [focusedId, setFocusedId] = useState<string | null>(null);

  const series: ComparisonSeriesItem[] = [
    {
      id: 'annual-exposure',
      label: 'Estimated Annual Fraud Exposure',
      sublabel: 'Total modeled loss across all assumed suspicious incidents',
      amountInr: annualExposureInr,
      barClass: 'from-slate-500 to-vg-blue',
      textClass: 'text-blue-400',
    },
    {
      id: 'addressable-exposure',
      label: 'Addressable Voice-Fraud Exposure',
      sublabel: 'Portion attributable to voice-channel social engineering & spoofing',
      amountInr: addressableExposureInr,
      barClass: 'from-vg-blue to-vg-cyan',
      textClass: 'text-vg-cyan',
    },
    {
      id: 'prevented-loss',
      label: 'Illustrative Potential Prevented Loss',
      sublabel: 'Modeled mitigation based on assumed intervention effectiveness',
      amountInr: preventedLossInr,
      barClass: 'from-vg-cyan to-emerald-400',
      textClass: 'text-emerald-300',
    },
    {
      id: 'solution-cost',
      label: 'Assumed Annual Solution Cost',
      sublabel: 'Benchmark investment compared against illustrative prevented loss',
      amountInr: solutionCostInr,
      barClass: 'from-amber-500/80 to-amber-400',
      textClass: 'text-amber-300',
    },
  ];

  const maxAmount = Math.max(...series.map((s) => s.amountInr), 1);

  return (
    <section className="rounded-xl border border-vg-border bg-vg-panel p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-base font-semibold text-vg-text">
              Exposure vs. Illustrative Mitigation Comparison
            </h2>
            <SimulatedDataBadge label="Illustrative Model" />
          </div>
          <p className="mt-1 text-xs text-vg-muted">
            Visual comparison of modeled annual exposure, voice-channel addressable exposure, and
            illustrative prevented loss (in INR).
          </p>
        </div>

        <div className="rounded-lg border border-vg-border bg-vg-input px-3 py-1.5 text-right">
          <p className="text-[11px] text-vg-muted">Voice Share of Exposure</p>
          <p className="font-mono text-xs font-semibold text-vg-cyan">
            {annualExposureInr > 0
              ? `${((addressableExposureInr / annualExposureInr) * 100).toFixed(1)}%`
              : '0.0%'}
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {series.map((item) => {
          const widthPct = maxAmount > 0 ? Math.max((item.amountInr / maxAmount) * 100, 1.5) : 0;
          const shareOfTotal =
            annualExposureInr > 0 ? (item.amountInr / annualExposureInr) * 100 : 0;
          const isFocused = focusedId === item.id;

          return (
            <div
              key={item.id}
              onMouseEnter={() => setFocusedId(item.id)}
              onMouseLeave={() => setFocusedId(null)}
              className={`rounded-lg border p-3.5 transition-colors ${
                isFocused
                  ? 'border-vg-cyan/45 bg-vg-card'
                  : 'border-vg-border bg-vg-card/85'
              }`}
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold text-vg-text">{item.label}</p>
                  <p className="text-[11px] text-vg-muted">{item.sublabel}</p>
                </div>
                <div className="flex items-baseline gap-2.5 tabular-nums sm:text-right">
                  <span className={`font-mono text-sm font-semibold ${item.textClass}`}>
                    {formatInrCompact(item.amountInr)}
                  </span>
                  <span className="font-mono text-[11px] text-vg-muted">
                    ({formatInr(item.amountInr)})
                  </span>
                </div>
              </div>

              <div className="mt-2.5 flex items-center gap-3">
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-vg-input">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r transition-all duration-300 ${item.barClass}`}
                    style={{ width: `${Math.min(100, widthPct)}%` }}
                  />
                </div>
                <span className="w-16 text-right font-mono text-[11px] text-vg-muted tabular-nums">
                  {shareOfTotal.toFixed(1)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
