import { useState } from 'react';
import type { SimulatedApiExchange } from '../types';
import { SimulatedDataBadge } from './StatusBadge';

interface NeuroCallPayloadViewerProps {
  exchange: SimulatedApiExchange;
  onSimulateRun: () => void;
}

export function NeuroCallPayloadViewer({
  exchange,
  onSimulateRun,
}: NeuroCallPayloadViewerProps) {
  const [activeTab, setActiveTab] = useState<'both' | 'request' | 'response'>('both');
  const [copiedTarget, setCopiedTarget] = useState<'request' | 'response' | null>(null);

  const requestJson = JSON.stringify(exchange.requestPayload, null, 2);
  const responseJson = JSON.stringify(exchange.responsePayload, null, 2);

  const handleCopy = async (target: 'request' | 'response', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      window.setTimeout(() => setCopiedTarget(null), 1600);
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  };

  return (
    <section className="rounded-xl border border-vg-border bg-vg-panel p-5">
      <div className="flex flex-col gap-3 border-b border-vg-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-base font-semibold text-vg-text">
              JSON Payload Inspector &amp; Simulated API Viewer
            </h2>
            <SimulatedDataBadge label="Local Simulation · Zero External Calls" />
          </div>
          <p className="mt-1 text-xs text-vg-muted">
            Inspect formatted fictional request/response JSON payloads generated locally in browser
            memory.
          </p>
        </div>

        <button
          type="button"
          onClick={onSimulateRun}
          className="shrink-0 rounded-lg border border-vg-cyan/55 bg-vg-card px-3.5 py-2 text-xs font-semibold text-vg-cyan transition-colors hover:border-vg-cyan"
        >
          Run Simulated Evaluation
        </button>
      </div>

      {/* Simulated HTTP Metadata Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-vg-border bg-vg-input px-3.5 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded border border-vg-cyan/30 bg-vg-card px-2 py-0.5 font-mono text-[11px] font-semibold text-vg-cyan">
            SIMULATED
          </span>
          <code className="font-mono text-[11px] text-vg-text">{exchange.simulatedEndpoint}</code>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-vg-muted">
          <span className="text-emerald-300">{exchange.statusLabel}</span>
          <span>{exchange.simulatedLatencyMs} ms (local)</span>
          <span>ID: {exchange.simulationId}</span>
        </div>
      </div>

      {/* View Toggle Tabs */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex rounded-lg border border-vg-border bg-vg-input p-1"
          role="group"
          aria-label="Payload view mode"
        >
          {(
            [
              { id: 'both', label: 'Split Request & Response' },
              { id: 'request', label: 'Request Payload' },
              { id: 'response', label: 'Response Payload' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border border-vg-cyan/35 bg-vg-card text-vg-cyan'
                    : 'border border-transparent text-vg-muted hover:text-vg-text'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <span className="text-[11px] text-vg-muted">
          Last simulated run: {new Date(exchange.executedAt).toLocaleTimeString('en-IN')}
        </span>
      </div>

      {/* JSON Panes */}
      <div
        className={`mt-4 grid gap-4 ${
          activeTab === 'both' ? 'lg:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {activeTab === 'both' || activeTab === 'request' ? (
          <div className="rounded-xl border border-vg-border bg-vg-input">
            <div className="flex items-center justify-between border-b border-vg-border px-3.5 py-2">
              <span className="text-xs font-semibold text-vg-text">
                Simulated Request JSON (Fictional)
              </span>
              <button
                type="button"
                onClick={() => handleCopy('request', requestJson)}
                className="rounded border border-vg-border bg-vg-card px-2 py-0.5 text-[11px] text-vg-cyan hover:border-vg-cyan/60"
              >
                {copiedTarget === 'request' ? 'Copied' : 'Copy JSON'}
              </button>
            </div>
            <pre className="max-h-80 overflow-auto p-3.5 font-mono text-[11px] leading-relaxed text-cyan-200">
              {requestJson}
            </pre>
          </div>
        ) : null}

        {activeTab === 'both' || activeTab === 'response' ? (
          <div className="rounded-xl border border-vg-border bg-vg-input">
            <div className="flex items-center justify-between border-b border-vg-border px-3.5 py-2">
              <span className="text-xs font-semibold text-vg-text">
                Simulated Response JSON (Fictional)
              </span>
              <button
                type="button"
                onClick={() => handleCopy('response', responseJson)}
                className="rounded border border-vg-border bg-vg-card px-2 py-0.5 text-[11px] text-vg-cyan hover:border-vg-cyan/60"
              >
                {copiedTarget === 'response' ? 'Copied' : 'Copy JSON'}
              </button>
            </div>
            <pre className="max-h-80 overflow-auto p-3.5 font-mono text-[11px] leading-relaxed text-emerald-200">
              {responseJson}
            </pre>
          </div>
        ) : null}
      </div>
    </section>
  );
}
