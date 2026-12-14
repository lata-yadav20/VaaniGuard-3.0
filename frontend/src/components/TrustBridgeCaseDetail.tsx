import { useState } from 'react';
import { TRUSTBRIDGE_METHODS } from '../data/trustBridgeCases';
import type {
  TrustBridgeCase,
  TrustBridgeCaseStatus,
  TrustBridgeMethod,
} from '../types';
import { AlertTriangleIcon } from './Icons';
import { RiskBadge, SimulatedDataBadge, TrustBridgeStatusBadge } from './StatusBadge';

const CASE_STATUSES: TrustBridgeCaseStatus[] = [
  'Pending',
  'Verification passed',
  'Verification failed',
  'Expired',
  'Escalated',
];

interface TrustBridgeCaseDetailProps {
  activeCase: TrustBridgeCase;
  onUpdateStatus: (
    caseId: string,
    nextStatus: TrustBridgeCaseStatus,
    nextMethod: TrustBridgeMethod,
    reason: string
  ) => void;
  onSimulateMethod: (caseId: string, method: TrustBridgeMethod) => void;
  onAddNote: (caseId: string, text: string) => void;
}

export function TrustBridgeCaseDetail({
  activeCase,
  onUpdateStatus,
  onSimulateMethod,
  onAddNote,
}: TrustBridgeCaseDetailProps) {
  const [nextStatus, setNextStatus] = useState<TrustBridgeCaseStatus>(
    activeCase.customerVerificationStatus
  );
  const [selectedMethod, setSelectedMethod] = useState<TrustBridgeMethod>(
    activeCase.verificationMethod
  );
  const [statusReason, setStatusReason] = useState('');
  const [statusError, setStatusError] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [historyTab, setHistoryTab] = useState<'timeline' | 'decisions' | 'audit'>(
    'timeline'
  );

  const handleStatusSubmit = () => {
    if (!statusReason.trim()) {
      setStatusError('Please record a brief reason before updating the verification status.');
      return;
    }
    setStatusError(null);
    onUpdateStatus(activeCase.caseId, nextStatus, selectedMethod, statusReason);
    setStatusReason('');
  };

  const handleNoteSubmit = () => {
    if (!noteInput.trim()) return;
    onAddNote(activeCase.caseId, noteInput);
    setNoteInput('');
  };

  return (
    <div className="space-y-5">
      {/* Case Header & Risk Context */}
      <section className="rounded-xl border border-vg-border bg-vg-panel p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-vg-border pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-bold text-vg-cyan">
                {activeCase.caseId}
              </span>
              <SimulatedDataBadge label="Simulated Case" />
            </div>
            <h2 className="mt-1.5 text-lg font-bold text-vg-text">
              {activeCase.requestedAction}
            </h2>
            <p className="mt-0.5 text-xs text-vg-muted">
              {activeCase.customerAlias} · {activeCase.accountSegment} · Related:{' '}
              {activeCase.relatedRequestRef}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <RiskBadge tier={activeCase.riskLevel} score={activeCase.simulatedVoiceScore} />
            <TrustBridgeStatusBadge status={activeCase.customerVerificationStatus} />
          </div>
        </div>

        {/* Risk Context & Verified Directory Reference */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-vg-border bg-vg-card p-3.5">
            <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              Reason Verification Is Required
            </p>
            <p className="mt-1 text-xs leading-relaxed text-vg-text">
              {activeCase.verificationReason}
            </p>
          </div>

          <div className="rounded-xl border border-vg-border bg-vg-card p-3.5">
            <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              Risk Context &amp; Directory Source
            </p>
            <p className="mt-1 text-xs text-vg-text">
              Active Method: <span className="text-vg-cyan">{activeCase.verificationMethod}</span>
            </p>
            <p className="mt-1 text-[11px] text-vg-muted">
              Directory Source: {activeCase.verifiedDirectoryRef}
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-amber-400/25 bg-vg-input p-3">
          <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <p className="text-[11px] leading-relaxed text-vg-muted">
            Guardrail: Voice alone and voice-risk scores ({activeCase.simulatedVoiceScore}/100)
            never prove identity. Never use caller-supplied contact details as the sole callback
            source.
          </p>
        </div>
      </section>

      {/* Verification Method & Case Workflow Controls */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Simulated Verification Method & Workflow Status Updater */}
        <section className="rounded-xl border border-vg-border bg-vg-panel p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-vg-border pb-3">
            <div>
              <h3 className="text-sm font-semibold text-vg-text">
                Verification Method &amp; Status Workflow
              </h3>
              <p className="text-[11px] text-vg-muted">
                Simulated controls only — no real OTPs, SMS, push, or calls are sent.
              </p>
            </div>
            <SimulatedDataBadge label="Simulated Action" />
          </div>

          <div>
            <label
              htmlFor="tb-method-select"
              className="block text-[11px] font-semibold text-vg-muted uppercase"
            >
              Independent Verification Method (Simulated)
            </label>
            <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
              <select
                id="tb-method-select"
                value={selectedMethod}
                onChange={(e) => setSelectedMethod(e.target.value as TrustBridgeMethod)}
                className="flex-1 rounded-lg border border-vg-border bg-vg-input px-3 py-2 text-xs text-vg-text focus:border-vg-cyan focus:outline-none"
              >
                {TRUSTBRIDGE_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => onSimulateMethod(activeCase.caseId, selectedMethod)}
                className="shrink-0 rounded-lg border border-vg-cyan/45 bg-vg-card px-3 py-2 text-xs font-semibold text-vg-cyan transition-colors hover:border-vg-cyan"
              >
                Simulate Method Log
              </button>
            </div>
          </div>

          <div className="border-t border-vg-border pt-3 space-y-3">
            <div>
              <label
                htmlFor="tb-status-select"
                className="block text-[11px] font-semibold text-vg-muted uppercase"
              >
                Update Case Status
              </label>
              <select
                id="tb-status-select"
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value as TrustBridgeCaseStatus)}
                className="mt-1.5 w-full rounded-lg border border-vg-border bg-vg-input px-3 py-2 text-xs text-vg-text focus:border-vg-cyan focus:outline-none"
              >
                {CASE_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="tb-status-reason"
                className="block text-[11px] font-semibold text-vg-muted uppercase"
              >
                Status Decision Reason (Required)
              </label>
              <textarea
                id="tb-status-reason"
                rows={2}
                value={statusReason}
                onChange={(e) => {
                  setStatusReason(e.target.value);
                  if (statusError) setStatusError(null);
                }}
                placeholder="Record why verification passed, failed, expired, or escalated..."
                className="mt-1.5 w-full rounded-lg border border-vg-border bg-vg-input p-2.5 text-xs text-vg-text placeholder-vg-muted/60 focus:border-vg-cyan focus:outline-none"
              />
              {statusError ? (
                <p className="mt-1 text-[11px] text-rose-300">{statusError}</p>
              ) : null}
            </div>

            <button
              type="button"
              onClick={handleStatusSubmit}
              className="w-full rounded-lg border border-vg-cyan/55 bg-vg-card px-4 py-2 text-xs font-semibold text-vg-cyan transition-colors hover:border-vg-cyan"
            >
              Update Simulated Case Status
            </button>
          </div>
        </section>

        {/* Analyst Notes */}
        <section className="rounded-xl border border-vg-border bg-vg-panel p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-vg-border pb-3">
              <div>
                <h3 className="text-sm font-semibold text-vg-text">Analyst Notes</h3>
                <p className="text-[11px] text-vg-muted">
                  Saved locally with case timeline and audit trail.
                </p>
              </div>
              <span className="font-mono text-[11px] text-vg-cyan">
                {activeCase.notes.length} note{activeCase.notes.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
              {activeCase.notes.length === 0 ? (
                <p className="rounded-lg border border-vg-border bg-vg-input p-4 text-center text-xs text-vg-muted">
                  No analyst notes added to this case yet.
                </p>
              ) : (
                activeCase.notes.map((note) => (
                  <div
                    key={note.id}
                    className="rounded-lg border border-vg-border bg-vg-card p-3 text-xs"
                  >
                    <div className="flex items-center justify-between text-[11px] text-vg-muted">
                      <span className="font-medium text-vg-cyan">{note.author}</span>
                      <span>{note.timestamp}</span>
                    </div>
                    <p className="mt-1 leading-relaxed text-vg-text">{note.text}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="border-t border-vg-border pt-3 space-y-2">
            <label
              htmlFor="tb-new-note"
              className="block text-[11px] font-semibold text-vg-muted uppercase"
            >
              Add Analyst Note
            </label>
            <textarea
              id="tb-new-note"
              rows={2}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Document verification checks or directory confirmation observations..."
              className="w-full rounded-lg border border-vg-border bg-vg-input p-2.5 text-xs text-vg-text placeholder-vg-muted/60 focus:border-vg-cyan focus:outline-none"
            />
            <button
              type="button"
              disabled={!noteInput.trim()}
              onClick={handleNoteSubmit}
              className={`w-full rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                noteInput.trim()
                  ? 'border-vg-cyan/50 bg-vg-card text-vg-cyan hover:border-vg-cyan'
                  : 'cursor-not-allowed border-vg-border bg-vg-input text-vg-muted/50'
              }`}
            >
              Save Analyst Note
            </button>
          </div>
        </section>
      </div>

      {/* Case Timeline / Decision History / Audit Trail */}
      <section className="rounded-xl border border-vg-border bg-vg-panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-vg-border pb-3">
          <div
            className="inline-flex rounded-lg border border-vg-border bg-vg-input p-1"
            role="group"
            aria-label="Case history views"
          >
            {(
              [
                { id: 'timeline', label: `Case Timeline (${activeCase.timeline.length})` },
                {
                  id: 'decisions',
                  label: `Decision History (${activeCase.decisionHistory.length})`,
                },
                { id: 'audit', label: `Audit Trail (${activeCase.auditTrail.length})` },
              ] as const
            ).map((tab) => {
              const active = historyTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setHistoryTab(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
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
            Last updated: {activeCase.updatedAt}
          </span>
        </div>

        {historyTab === 'timeline' ? (
          <div className="mt-4 space-y-2.5">
            {activeCase.timeline.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-vg-border bg-vg-card p-3.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded border border-vg-border bg-vg-input px-2 py-0.5 text-[10px] font-semibold text-vg-cyan uppercase">
                      {item.eventType}
                    </span>
                    <span className="font-medium text-vg-text">{item.actor}</span>
                  </div>
                  <span className="font-mono text-[11px] text-vg-muted">{item.timestamp}</span>
                </div>
                <p className="mt-1.5 text-vg-text/90">{item.summary}</p>
                {item.reason ? (
                  <p className="mt-1 text-[11px] text-amber-300">Reason: {item.reason}</p>
                ) : null}
              </div>
            ))}
          </div>
        ) : historyTab === 'decisions' ? (
          <div className="mt-4 space-y-2.5">
            {activeCase.decisionHistory.length === 0 ? (
              <p className="rounded-lg border border-vg-border bg-vg-input p-5 text-center text-xs text-vg-muted">
                No status transitions recorded yet for this case.
              </p>
            ) : (
              activeCase.decisionHistory.map((dec) => (
                <div
                  key={dec.id}
                  className="rounded-lg border border-vg-border bg-vg-card p-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <TrustBridgeStatusBadge status={dec.previousStatus} />
                      <span className="text-vg-muted">→</span>
                      <TrustBridgeStatusBadge status={dec.newStatus} />
                    </div>
                    <span className="font-mono text-[11px] text-vg-muted">
                      {dec.timestamp} · {dec.analystName}
                    </span>
                  </div>
                  <p className="mt-2 text-[11px] text-vg-cyan">Method: {dec.methodUsed}</p>
                  <p className="mt-1 text-vg-text">{dec.reason}</p>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="mt-4 rounded-lg border border-vg-border bg-vg-input p-4">
            <ul className="space-y-2 font-mono text-[11px] text-vg-text/90">
              {activeCase.auditTrail.map((line, idx) => (
                <li
                  key={`${activeCase.caseId}-aud-${idx}`}
                  className="border-b border-vg-border/60 pb-1.5 last:border-none last:pb-0"
                >
                  {line}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
