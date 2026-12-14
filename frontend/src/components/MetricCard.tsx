import type { ExecutiveMetric } from '../types';
import { SimulatedDataBadge } from './StatusBadge';

const ACCENT_RING: Record<ExecutiveMetric['accent'], string> = {
  cyan: 'border-t-vg-cyan',
  blue: 'border-t-vg-blue',
  amber: 'border-t-amber-400/90',
  emerald: 'border-t-emerald-400/90',
};

const DELTA_TEXT: Record<ExecutiveMetric['accent'], string> = {
  cyan: 'text-vg-cyan',
  blue: 'text-blue-400',
  amber: 'text-amber-300',
  emerald: 'text-emerald-300',
};

export function MetricCard({ metric }: { metric: ExecutiveMetric }) {
  return (
    <article
      className={`rounded-xl border border-vg-border border-t-2 ${ACCENT_RING[metric.accent]} bg-vg-card p-5 transition-colors hover:border-vg-border-hover`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold tracking-wider text-vg-muted uppercase">
          {metric.label}
        </p>
        <SimulatedDataBadge label="Simulated" />
      </div>

      <p className="mt-3 text-3xl font-semibold tracking-tight text-vg-text tabular-nums">
        {metric.value}
      </p>

      <div className="mt-3 flex flex-col gap-1 border-t border-vg-border pt-3">
        <p className={`text-xs font-medium ${DELTA_TEXT[metric.accent]}`}>{metric.delta}</p>
        <p className="text-xs text-vg-muted">{metric.subtext}</p>
      </div>
    </article>
  );
}
