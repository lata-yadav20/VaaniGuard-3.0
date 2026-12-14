import { useState } from 'react';
import type { RiskDistributionItem, RiskTier, SignalDriver } from '../types';
import { SimulatedDataBadge } from './StatusBadge';

const TIER_BAR_COLORS: Record<RiskTier, string> = {
  Low: 'bg-cyan-400',
  Medium: 'bg-blue-500',
  High: 'bg-amber-400',
  Critical: 'bg-rose-500',
};

const TIER_DOT_COLORS: Record<RiskTier, string> = {
  Low: 'bg-cyan-400',
  Medium: 'bg-blue-400',
  High: 'bg-amber-400',
  Critical: 'bg-rose-400',
};

interface RiskDistributionChartProps {
  items: RiskDistributionItem[];
  signalDrivers: SignalDriver[];
  totalEvaluatedCalls: number;
  timeframeLabel: string;
}

export function RiskDistributionChart({
  items,
  signalDrivers,
  totalEvaluatedCalls,
  timeframeLabel,
}: RiskDistributionChartProps) {
  const [hoveredTier, setHoveredTier] = useState<RiskTier | null>(null);
  const activeItem = items.find((item) => item.tier === hoveredTier) ?? null;

  return (
    <section className="rounded-xl border border-vg-border bg-vg-panel p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-vg-text">Risk Tier Distribution</h2>
            <SimulatedDataBadge />
          </div>
          <p className="mt-1 text-xs text-vg-muted">
            Simulated voice-call classification across {totalEvaluatedCalls.toLocaleString()} calls (
            {timeframeLabel})
          </p>
        </div>

        <div className="rounded-lg border border-vg-border bg-vg-input px-3 py-1.5 text-right">
          <p className="text-[11px] text-vg-muted">Focused Tier</p>
          <p className="text-xs font-medium text-vg-cyan">
            {activeItem
              ? `${activeItem.tier}: ${activeItem.count.toLocaleString()} (${activeItem.percentage}%)`
              : 'Hover a tier to inspect'}
          </p>
        </div>
      </div>

      {/* Stacked proportional telemetry bar */}
      <div className="mt-5">
        <div
          className="flex h-4 w-full overflow-hidden rounded-full border border-vg-border bg-vg-input p-0.5"
          role="img"
          aria-label="Simulated call risk tier distribution bar"
        >
          {items.map((item) => {
            const minWidth = item.percentage < 1.5 ? 2.5 : item.percentage;
            const dimmed = hoveredTier !== null && hoveredTier !== item.tier;
            return (
              <button
                key={item.tier}
                type="button"
                onMouseEnter={() => setHoveredTier(item.tier)}
                onMouseLeave={() => setHoveredTier(null)}
                onFocus={() => setHoveredTier(item.tier)}
                onBlur={() => setHoveredTier(null)}
                style={{ width: `${minWidth}%` }}
                className={`h-full first:rounded-l-full last:rounded-r-full transition-opacity ${TIER_BAR_COLORS[item.tier]} ${
                  dimmed ? 'opacity-35' : 'opacity-100'
                }`}
                title={`${item.tier}: ${item.count.toLocaleString()} calls (${item.percentage}%)`}
                aria-label={`${item.tier} risk: ${item.count.toLocaleString()} calls (${item.percentage}%)`}
              />
            );
          })}
        </div>
      </div>

      {/* Per-tier rows + simulated signal drivers */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          {items.map((item) => {
            const isHighlighted = hoveredTier === item.tier;
            return (
              <div
                key={item.tier}
                onMouseEnter={() => setHoveredTier(item.tier)}
                onMouseLeave={() => setHoveredTier(null)}
                className={`rounded-lg border px-3.5 py-2.5 transition-colors ${
                  isHighlighted
                    ? 'border-vg-cyan/50 bg-vg-card'
                    : 'border-vg-border bg-vg-card/85'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${TIER_DOT_COLORS[item.tier]}`} />
                    <span className="font-semibold text-vg-text">{item.tier} Risk</span>
                    <span className="hidden text-vg-muted sm:inline">· {item.description}</span>
                  </div>
                  <div className="flex items-center gap-3 tabular-nums">
                    <span className="text-vg-muted">{item.exposureAmount}</span>
                    <span className="font-semibold text-vg-text">
                      {item.count.toLocaleString()}
                    </span>
                    <span className="w-12 text-right font-mono text-vg-cyan">
                      {item.percentage.toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-vg-input">
                  <div
                    className={`h-full rounded-full ${TIER_BAR_COLORS[item.tier]}`}
                    style={{ width: `${Math.max(item.percentage, 2)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-lg border border-vg-border bg-vg-card p-4 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold tracking-wider text-vg-text uppercase">
              Flagged Signal Mix (Simulated)
            </h3>
            <span className="text-[11px] text-vg-muted">High + Critical</span>
          </div>
          <p className="mt-1 text-xs text-vg-muted">
            Simulated NeuroCall detection categories triggering escalation.
          </p>

          <div className="mt-4 space-y-3.5">
            {signalDrivers.map((driver) => (
              <div key={driver.label}>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-vg-text">{driver.label}</span>
                  <span className="font-mono text-vg-cyan tabular-nums">
                    {driver.sharePercent}% ({driver.count})
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-vg-input">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-vg-blue to-vg-cyan"
                    style={{ width: `${driver.sharePercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
