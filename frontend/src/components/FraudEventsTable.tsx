import { useMemo, useState } from 'react';
import type { RiskTier, SimulatedFraudEvent } from '../types';
import { CloseIcon, SearchIcon } from './Icons';
import { RiskBadge, SimulatedDataBadge, VerificationBadge } from './StatusBadge';

const FILTER_OPTIONS: Array<'All' | RiskTier> = ['All', 'Critical', 'High', 'Medium', 'Low'];

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function FraudEventsTable({ events }: { events: SimulatedFraudEvent[] }) {
  const [tierFilter, setTierFilter] = useState<'All' | RiskTier>('All');
  const [query, setQuery] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<SimulatedFraudEvent | null>(
    events[0] ?? null
  );

  const filteredEvents = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return events.filter((event) => {
      const matchesTier = tierFilter === 'All' || event.riskTier === tierFilter;
      if (!matchesTier) return false;
      if (!normalized) return true;
      return (
        event.id.toLowerCase().includes(normalized) ||
        event.scenario.toLowerCase().includes(normalized) ||
        event.primarySignal.toLowerCase().includes(normalized) ||
        event.accountSegment.toLowerCase().includes(normalized) ||
        event.recommendedAction.toLowerCase().includes(normalized)
      );
    });
  }, [events, tierFilter, query]);

  return (
    <section className="rounded-xl border border-vg-border bg-vg-panel p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-base font-semibold text-vg-text">
              Recent Simulated Fraud Events
            </h2>
            <SimulatedDataBadge label="Simulated Telemetry" />
          </div>
          <p className="mt-1 text-xs text-vg-muted">
            Fictional call-risk incidents generated for demonstration. Select any row to inspect
            simulated signal notes.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-vg-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter scenario, segment, ID..."
              aria-label="Filter simulated fraud events"
              className="w-full rounded-lg border border-vg-border bg-vg-input py-1.5 pr-3 pl-9 text-xs text-vg-text placeholder-vg-muted/60 focus:border-vg-cyan focus:outline-none sm:w-56"
            />
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by risk tier">
            {FILTER_OPTIONS.map((option) => {
              const active = tierFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setTierFilter(option)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-vg-cyan/50 bg-vg-card text-vg-cyan'
                      : 'border-vg-border bg-vg-input text-vg-muted hover:border-vg-border-hover hover:text-vg-text'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Responsive table container */}
      <div className="mt-4 overflow-x-auto rounded-lg border border-vg-border bg-vg-input">
        <table className="min-w-full divide-y divide-vg-border text-left text-xs">
          <thead className="bg-vg-main text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
            <tr>
              <th scope="col" className="px-4 py-3">
                Event / Time
              </th>
              <th scope="col" className="px-4 py-3">
                Account Segment
              </th>
              <th scope="col" className="px-4 py-3">
                Scenario &amp; Simulated Signal
              </th>
              <th scope="col" className="px-4 py-3">
                Risk
              </th>
              <th scope="col" className="px-4 py-3">
                IntentLock Action
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Exposure
              </th>
              <th scope="col" className="px-4 py-3">
                TrustBridge
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-vg-border/80">
            {filteredEvents.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-vg-muted">
                  No simulated events match your current filter.
                </td>
              </tr>
            ) : (
              filteredEvents.map((event) => {
                const isSelected = selectedEvent?.id === event.id;
                return (
                  <tr
                    key={event.id}
                    onClick={() => setSelectedEvent(event)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-vg-card' : 'hover:bg-vg-panel'
                    }`}
                  >
                    <td className="whitespace-nowrap px-4 py-3.5 align-top">
                      <p className="font-mono font-medium text-vg-cyan">{event.id}</p>
                      <p className="mt-0.5 text-[11px] text-vg-muted">{event.timestamp}</p>
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <p className="font-medium text-vg-text">{event.accountSegment}</p>
                      <p className="mt-0.5 text-[11px] text-vg-muted">{event.channel}</p>
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <p className="font-medium text-vg-text">{event.scenario}</p>
                      <p className="mt-0.5 text-[11px] text-vg-muted">{event.primarySignal}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 align-top">
                      <RiskBadge tier={event.riskTier} score={event.riskScore} />
                    </td>
                    <td className="px-4 py-3.5 align-top text-vg-text/90">
                      {event.recommendedAction}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right align-top font-mono font-medium text-vg-text tabular-nums">
                      {formatCurrency(event.estimatedAmount)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 align-top">
                      <VerificationBadge status={event.verificationStatus} />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Selected simulated event inspection summary */}
      {selectedEvent ? (
        <div className="mt-4 rounded-lg border border-vg-border bg-vg-card p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-vg-cyan">
                {selectedEvent.id}
              </span>
              <span className="text-xs text-vg-muted">· {selectedEvent.callerAlias}</span>
              <SimulatedDataBadge label="Fictional Case" />
            </div>
            <button
              type="button"
              onClick={() => setSelectedEvent(null)}
              className="rounded p-1 text-vg-muted hover:bg-vg-panel hover:text-vg-text"
              aria-label="Close event summary"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-vg-text/90">
            {selectedEvent.simulatedNotes}
          </p>
        </div>
      ) : null}
    </section>
  );
}
