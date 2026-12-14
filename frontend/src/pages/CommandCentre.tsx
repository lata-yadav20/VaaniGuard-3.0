import { useState } from 'react';
import {
  AlertTriangleIcon,
  FraudEventsTable,
  MetricCard,
  RiskDistributionChart,
  SimulatedDataBadge,
} from '../components';
import { COMMAND_CENTRE_SNAPSHOTS } from '../data/mockCommandCentre';
import type { ModuleId, TimeframeKey } from '../types';

const TIMEFRAMES: Array<{ key: TimeframeKey; label: string }> = [
  { key: '24h', label: '24 Hours' },
  { key: '7d', label: '7 Days' },
  { key: '30d', label: '30 Days' },
];

export function CommandCentre({ onNavigate }: { onNavigate: (id: ModuleId) => void }) {
  const [timeframe, setTimeframe] = useState<TimeframeKey>('24h');
  const snapshot = COMMAND_CENTRE_SNAPSHOTS[timeframe];

  return (
    <div className="space-y-6">
      {/* Page header & timeframe selector */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-vg-text">
              Executive Command Centre
            </h1>
            <SimulatedDataBadge label="Simulated Data" />
          </div>
          <p className="mt-1 text-sm text-vg-muted">
            Voice-fraud posture across monitored banking channels, simulated detection signals, and
            TrustBridge verifications.
          </p>
        </div>

        <div
          className="inline-flex rounded-lg border border-vg-border bg-vg-input p-1"
          role="group"
          aria-label="Select dashboard timeframe"
        >
          {TIMEFRAMES.map((item) => {
            const active = timeframe === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTimeframe(item.key)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border border-vg-cyan/35 bg-vg-card text-vg-cyan'
                    : 'border border-transparent text-vg-muted hover:text-vg-text'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Explicit simulation disclosure banner */}
      <div className="flex flex-col gap-3 rounded-xl border border-vg-border bg-vg-panel px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertTriangleIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          <div>
            <p className="text-xs font-semibold text-vg-text">
              Simulated Intelligence Environment — Fictional Banking Demo Data
            </p>
            <p className="mt-0.5 text-xs text-vg-muted">
              All call metrics, exposure values, and NeuroCall voice signals shown below are
              locally simulated for demonstration. No live telephony or external NeuroCall API is
              connected.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('neurocall')}
          className="shrink-0 rounded-lg border border-vg-cyan/35 bg-vg-card px-3 py-1.5 text-xs font-medium text-vg-cyan transition-colors hover:border-vg-cyan/60"
        >
          View Sandbox Status
        </button>
      </div>

      {/* Executive overview cards */}
      <section aria-label="Executive overview metrics">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {snapshot.metrics.map((metric) => (
            <MetricCard key={metric.id} metric={metric} />
          ))}
        </div>
      </section>

      {/* Risk distribution chart */}
      <RiskDistributionChart
        items={snapshot.riskDistribution}
        signalDrivers={snapshot.signalDrivers}
        totalEvaluatedCalls={snapshot.totalEvaluatedCalls}
        timeframeLabel={snapshot.timeframeLabel}
      />

      {/* Recent simulated fraud events table */}
      <FraudEventsTable events={snapshot.events} />
    </div>
  );
}
