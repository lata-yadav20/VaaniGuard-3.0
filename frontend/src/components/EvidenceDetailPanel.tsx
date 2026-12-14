import { useState } from 'react';
import type { EvidenceRecord, EvidenceReviewStatus } from '../types';
import {
  EvidenceReviewBadge,
  RiskBadge,
  SimulatedDataBadge,
} from './StatusBadge';

interface EvidenceDetailPanelProps {
  record: EvidenceRecord;
  onUpdateReview: (
    evidenceId: string,
    nextStatus: EvidenceReviewStatus,
    note?: string
  ) => void;
  onAddNote: (evidenceId: string, note: string) => void;
  onExportRecord: (record: EvidenceRecord, format: 'csv' | 'json') => void;
}

export function EvidenceDetailPanel({
  record,
  onUpdateReview,
  onAddNote,
  onExportRecord,
}: EvidenceDetailPanelProps) {
  const [noteInput, setNoteInput] = useState('');
  const [historyTab, setHistoryTab] = useState<'timeline' | 'audit'>('timeline');

  const handleSaveNote = () => {
    if (!noteInput.trim()) return;
    onAddNote(record.evidenceId, noteInput);
    setNoteInput('');
  };

  return (
    <section className="rounded-xl border border-vg-border bg-vg-panel p-5 space-y-5">
      {/* Record Header */}
      <div className="flex flex-col gap-3 border-b border-vg-border pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-bold text-vg-cyan">
              {record.evidenceId}
            </span>
            <span className="rounded border border-vg-border bg-vg-input px-2 py-0.5 text-[11px] text-vg-muted">
              {record.sourceModule}
            </span>
            <SimulatedDataBadge label="Simulated Evidence" />
          </div>
          <h2 className="mt-1.5 text-lg font-bold text-vg-text">{record.eventType}</h2>
          <p className="mt-0.5 text-xs text-vg-muted">
            Related Case / Request:{' '}
            <span className="font-mono text-vg-cyan">{record.relatedCaseId}</span> ·{' '}
            {record.timestamp}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <RiskBadge tier={record.riskLevel} score={record.simulatedRiskScore} />
          <EvidenceReviewBadge status={record.reviewStatus} />
        </div>
      </div>

      {/* Original Simulated Event + Policy & Verification */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-xl border border-vg-border bg-vg-card p-4">
            <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              Original Simulated Event
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-vg-text">
              {record.originalSimulatedEvent}
            </p>
          </div>

          <div className="rounded-xl border border-vg-border bg-vg-card p-4">
            <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              Risk Indicators &amp; Explanations ({record.riskIndicators.length})
            </p>
            <ul className="mt-2 space-y-1.5">
              {record.riskIndicators.map((indicator) => (
                <li
                  key={indicator}
                  className="rounded-lg border border-vg-border bg-vg-input px-3 py-2 text-xs text-vg-text/90"
                >
                  {indicator}
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-vg-border bg-vg-card p-4">
              <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
                Policy Decision
              </p>
              <p className="mt-1.5 text-xs font-medium text-vg-cyan">
                {record.policyDecision}
              </p>
            </div>
            <div className="rounded-xl border border-vg-border bg-vg-card p-4">
              <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
                Verification Status
              </p>
              <p className="mt-1.5 text-xs font-medium text-vg-text">
                {record.verificationStatus}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Review Controls, Export Selected, & Analyst Notes */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border border-vg-border bg-vg-card p-4 space-y-3">
            <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              Analyst Review Actions
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onUpdateReview(record.evidenceId, 'Reviewed')}
                className={`rounded-lg border px-2.5 py-2 text-[11px] font-semibold transition-colors ${
                  record.reviewStatus === 'Reviewed'
                    ? 'border-emerald-500/50 bg-vg-input text-emerald-300'
                    : 'border-vg-border bg-vg-input text-vg-muted hover:border-emerald-500/40 hover:text-emerald-300'
                }`}
              >
                Mark Reviewed
              </button>
              <button
                type="button"
                onClick={() => onUpdateReview(record.evidenceId, 'Escalated')}
                className={`rounded-lg border px-2.5 py-2 text-[11px] font-semibold transition-colors ${
                  record.reviewStatus === 'Escalated'
                    ? 'border-rose-500/50 bg-vg-input text-rose-300'
                    : 'border-vg-border bg-vg-input text-vg-muted hover:border-rose-500/40 hover:text-rose-300'
                }`}
              >
                Escalate Case
              </button>
              <button
                type="button"
                onClick={() => onUpdateReview(record.evidenceId, 'Pending Review')}
                className={`rounded-lg border px-2.5 py-2 text-[11px] font-semibold transition-colors ${
                  record.reviewStatus === 'Pending Review'
                    ? 'border-vg-cyan/50 bg-vg-input text-vg-cyan'
                    : 'border-vg-border bg-vg-input text-vg-muted hover:border-vg-cyan/40 hover:text-vg-cyan'
                }`}
              >
                Set Pending
              </button>
            </div>

            <div className="border-t border-vg-border pt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onExportRecord(record, 'csv')}
                className="flex-1 rounded-lg border border-vg-border bg-vg-input px-3 py-1.5 text-[11px] font-medium text-vg-cyan hover:border-vg-cyan/50"
              >
                Export Record CSV
              </button>
              <button
                type="button"
                onClick={() => onExportRecord(record, 'json')}
                className="flex-1 rounded-lg border border-vg-border bg-vg-input px-3 py-1.5 text-[11px] font-medium text-vg-cyan hover:border-vg-cyan/50"
              >
                Export Record JSON
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-vg-border bg-vg-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
                Analyst Notes ({record.analystNotes.length})
              </p>
            </div>
            <div className="max-h-36 space-y-2 overflow-y-auto pr-1">
              {record.analystNotes.length === 0 ? (
                <p className="rounded-lg border border-vg-border bg-vg-input p-3 text-center text-xs text-vg-muted">
                  No analyst notes recorded yet.
                </p>
              ) : (
                record.analystNotes.map((note, idx) => (
                  <p
                    key={`${record.evidenceId}-note-${idx}`}
                    className="rounded-lg border border-vg-border bg-vg-input p-2.5 text-xs text-vg-text/90"
                  >
                    {note}
                  </p>
                ))
              )}
            </div>

            <div className="space-y-2 border-t border-vg-border pt-2.5">
              <textarea
                rows={2}
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Add fictional investigation observation..."
                aria-label="Add analyst note to evidence record"
                className="w-full rounded-lg border border-vg-border bg-vg-input p-2.5 text-xs text-vg-text placeholder-vg-muted/60 focus:border-vg-cyan focus:outline-none"
              />
              <button
                type="button"
                disabled={!noteInput.trim()}
                onClick={handleSaveNote}
                className={`w-full rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  noteInput.trim()
                    ? 'border-vg-cyan/50 bg-vg-input text-vg-cyan hover:border-vg-cyan'
                    : 'cursor-not-allowed border-vg-border bg-vg-input text-vg-muted/50'
                }`}
              >
                Add Analyst Note
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Record Event Timeline & Audit History */}
      <div className="rounded-xl border border-vg-border bg-vg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-vg-border pb-3">
          <div
            className="inline-flex rounded-lg border border-vg-border bg-vg-input p-1"
            role="group"
            aria-label="Evidence record history tabs"
          >
            <button
              type="button"
              onClick={() => setHistoryTab('timeline')}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                historyTab === 'timeline'
                  ? 'border border-vg-cyan/35 bg-vg-card text-vg-cyan'
                  : 'border border-transparent text-vg-muted hover:text-vg-text'
              }`}
            >
              Event Timeline ({record.timeline.length})
            </button>
            <button
              type="button"
              onClick={() => setHistoryTab('audit')}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                historyTab === 'audit'
                  ? 'border border-vg-cyan/35 bg-vg-card text-vg-cyan'
                  : 'border border-transparent text-vg-muted hover:text-vg-text'
              }`}
            >
              Record Audit History ({record.auditHistory.length})
            </button>
          </div>
          <span className="text-[11px] text-vg-muted">Simulated Evidence Trail</span>
        </div>

        {historyTab === 'timeline' ? (
          <div className="mt-3 space-y-2">
            {record.timeline.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-vg-border bg-vg-input p-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded border border-vg-border bg-vg-card px-2 py-0.5 text-[10px] font-semibold text-vg-cyan uppercase">
                      {item.action}
                    </span>
                    <span className="text-[11px] text-vg-muted">{item.source}</span>
                  </div>
                  <span className="font-mono text-[11px] text-vg-muted">{item.timestamp}</span>
                </div>
                <p className="mt-1.5 text-vg-text/90">{item.detail}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-3 space-y-2">
            {record.auditHistory.map((aud) => (
              <div
                key={aud.id}
                className="rounded-lg border border-vg-border bg-vg-input p-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-vg-cyan">{aud.action}</span>
                  <span className="font-mono text-[11px] text-vg-muted">
                    {aud.timestamp} · {aud.source}
                  </span>
                </div>
                <p className="mt-1 text-vg-text/90">{aud.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
