import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangleIcon,
  EvidenceDetailPanel,
  EvidenceReviewBadge,
  RiskBadge,
  SearchIcon,
  SimulatedDataBadge,
} from '../components';
import {
  collectAllAuditEvents,
  INITIAL_EVIDENCE_RECORDS,
} from '../data/evidenceTrailData';
import type {
  EvidenceFilterState,
  EvidenceRecord,
  EvidenceReviewStatus,
  EvidenceSourceModule,
  RiskTier,
} from '../types';
import {
  appendEvidenceNote,
  buildEvidenceExportCsv,
  buildEvidenceExportJson,
  computeEvidenceStats,
  DEFAULT_EVIDENCE_FILTERS,
  filterEvidenceRecords,
  mergeLiveModuleEvidence,
  updateEvidenceRecordReview,
} from '../utils/evidenceTrailHelpers';

const EVIDENCE_STORAGE_KEY = 'vaaniguard_evidencetrail_records_v1';

const RISK_OPTIONS: Array<'All' | RiskTier> = [
  'All',
  'Critical',
  'High',
  'Medium',
  'Low',
];

const SOURCE_OPTIONS: Array<'All' | EvidenceSourceModule> = [
  'All',
  'NeuroCall Sandbox',
  'IntentLock Engine',
  'TrustBridge Portal',
  'AgentShield Simulator',
];

const REVIEW_STATUS_OPTIONS: Array<'All' | EvidenceReviewStatus> = [
  'All',
  'Pending Review',
  'Reviewed',
  'Escalated',
];

function loadEvidenceRecords(): EvidenceRecord[] {
  try {
    const raw = window.localStorage.getItem(EVIDENCE_STORAGE_KEY);
    const base = raw ? (JSON.parse(raw) as EvidenceRecord[]) : INITIAL_EVIDENCE_RECORDS;
    const validBase =
      Array.isArray(base) && base.length > 0 ? base : INITIAL_EVIDENCE_RECORDS;
    return mergeLiveModuleEvidence(validBase);
  } catch {
    return INITIAL_EVIDENCE_RECORDS;
  }
}

function triggerFileDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function EvidenceTrail() {
  const [records, setRecords] = useState<EvidenceRecord[]>(() => loadEvidenceRecords());
  const [filters, setFilters] = useState<EvidenceFilterState>(DEFAULT_EVIDENCE_FILTERS);
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string>(
    () => records[0]?.evidenceId ?? INITIAL_EVIDENCE_RECORDS[0].evidenceId
  );
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(EVIDENCE_STORAGE_KEY, JSON.stringify(records));
    } catch {
      // Ignore storage quota or restricted-mode errors.
    }
  }, [records]);

  const allAuditEvents = useMemo(() => collectAllAuditEvents(records), [records]);
  const stats = useMemo(
    () => computeEvidenceStats(records, allAuditEvents),
    [records, allAuditEvents]
  );

  const filteredRecords = useMemo(
    () => filterEvidenceRecords(records, filters),
    [records, filters]
  );

  const selectedRecord = useMemo(
    () =>
      filteredRecords.find((r) => r.evidenceId === selectedEvidenceId) ??
      records.find((r) => r.evidenceId === selectedEvidenceId) ??
      filteredRecords[0] ??
      null,
    [filteredRecords, records, selectedEvidenceId]
  );

  const handleUpdateReview = (
    evidenceId: string,
    nextStatus: EvidenceReviewStatus,
    note?: string
  ) => {
    setRecords((prev) =>
      prev.map((rec) =>
        rec.evidenceId === evidenceId
          ? updateEvidenceRecordReview(rec, nextStatus, note)
          : rec
      )
    );
  };

  const handleAddNote = (evidenceId: string, note: string) => {
    setRecords((prev) =>
      prev.map((rec) =>
        rec.evidenceId === evidenceId ? appendEvidenceNote(rec, note) : rec
      )
    );
  };

  const handleExport = (targetRecords: EvidenceRecord[], format: 'csv' | 'json', label: string) => {
    if (targetRecords.length === 0) return;
    const stamp = new Date().toISOString().slice(0, 10);
    if (format === 'csv') {
      const csv = buildEvidenceExportCsv(targetRecords);
      triggerFileDownload(
        csv,
        `vaaniguard-simulated-evidence-${stamp}.csv`,
        'text/csv;charset=utf-8'
      );
    } else {
      const json = buildEvidenceExportJson(targetRecords);
      triggerFileDownload(
        json,
        `vaaniguard-simulated-evidence-${stamp}.json`,
        'application/json;charset=utf-8'
      );
    }
    setExportNotice(
      `Exported ${targetRecords.length} simulated ${label} record(s) as ${format.toUpperCase()} (fictional demo data only; no secrets or customer PII).`
    );
  };

  const handleResetEvidence = () => {
    const fresh = mergeLiveModuleEvidence(INITIAL_EVIDENCE_RECORDS);
    setRecords(fresh);
    setFilters(DEFAULT_EVIDENCE_FILTERS);
    setSelectedEvidenceId(fresh[0]?.evidenceId ?? INITIAL_EVIDENCE_RECORDS[0].evidenceId);
    setExportNotice(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-vg-text">
              EvidenceTrail Audit &amp; Investigation History
            </h1>
            <SimulatedDataBadge label="Simulated Evidence Only" />
          </div>
          <p className="mt-1 text-sm text-vg-muted">
            Searchable cross-module investigation archive, decision audit trail, and simulated
            evidence export center.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={filteredRecords.length === 0}
            onClick={() => handleExport(filteredRecords, 'csv', 'filtered')}
            className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
              filteredRecords.length > 0
                ? 'border-vg-cyan/50 bg-vg-card text-vg-cyan hover:border-vg-cyan'
                : 'cursor-not-allowed border-vg-border bg-vg-input text-vg-muted/50'
            }`}
          >
            Export Filtered CSV
          </button>
          <button
            type="button"
            disabled={filteredRecords.length === 0}
            onClick={() => handleExport(filteredRecords, 'json', 'filtered')}
            className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
              filteredRecords.length > 0
                ? 'border-vg-cyan/50 bg-vg-card text-vg-cyan hover:border-vg-cyan'
                : 'cursor-not-allowed border-vg-border bg-vg-input text-vg-muted/50'
            }`}
          >
            Export Filtered JSON
          </button>
          <button
            type="button"
            onClick={handleResetEvidence}
            className="rounded-lg border border-vg-border bg-vg-panel px-3 py-2 text-xs font-medium text-vg-muted transition-colors hover:border-vg-border-hover hover:text-vg-text"
          >
            Reset Evidence
          </button>
        </div>
      </div>

      {/* Explicit Simulated Evidence Disclaimer */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-400/25 bg-vg-panel px-4 py-3.5">
        <AlertTriangleIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
        <p className="text-xs leading-relaxed text-vg-muted">
          <span className="font-semibold text-amber-300">
            Simulated Audit &amp; Evidence Environment:
          </span>{' '}
          Every investigation record, timeline entry, and CSV/JSON export on this page contains{' '}
          <strong className="text-vg-text">fictional simulated demo data</strong>—not real
          banking evidence, customer PII, credentials, or secrets.
        </p>
      </div>

      {exportNotice ? (
        <div className="rounded-xl border border-emerald-500/30 bg-vg-card px-4 py-2.5 text-xs text-emerald-300">
          {exportNotice}
        </div>
      ) : null}

      {/* 1. EvidenceTrail Dashboard (5 KPI Cards) */}
      <section aria-label="EvidenceTrail overview metrics">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <article className="rounded-xl border border-vg-border border-t-2 border-t-vg-cyan bg-vg-card p-4">
            <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              Total Records
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-vg-text tabular-nums">
              {stats.total}
            </p>
            <p className="mt-1 text-[11px] text-vg-muted">Cross-module simulated cases</p>
          </article>

          <article className="rounded-xl border border-vg-border border-t-2 border-t-emerald-400/90 bg-vg-card p-4">
            <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              Reviewed Records
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-emerald-300 tabular-nums">
              {stats.reviewed}
            </p>
            <p className="mt-1 text-[11px] text-vg-muted">Analyst review completed</p>
          </article>

          <article className="rounded-xl border border-vg-border border-t-2 border-t-vg-blue bg-vg-card p-4">
            <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              Pending Reviews
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-vg-cyan tabular-nums">
              {stats.pending}
            </p>
            <p className="mt-1 text-[11px] text-vg-muted">Awaiting analyst sign-off</p>
          </article>

          <article className="rounded-xl border border-vg-border border-t-2 border-t-rose-500/90 bg-vg-card p-4">
            <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              Escalated Cases
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-rose-300 tabular-nums">
              {stats.escalated}
            </p>
            <p className="mt-1 text-[11px] text-vg-muted">Senior fraud escalation</p>
          </article>

          <article className="rounded-xl border border-vg-border border-t-2 border-t-amber-400/90 bg-vg-card p-4">
            <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              Audit Events
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-amber-300 tabular-nums">
              {stats.recentAuditCount}
            </p>
            <p className="mt-1 text-[11px] text-vg-muted">Logged simulated actions</p>
          </article>
        </div>
      </section>

      {/* 2 & 5. Search, Filters, and Investigation Evidence Records Table */}
      <section className="rounded-xl border border-vg-border bg-vg-panel p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-vg-text">
              Investigation Evidence Records ({filteredRecords.length})
            </h2>
            <p className="mt-0.5 text-xs text-vg-muted">
              Filter by risk level, source module, review status, date range, or case ID.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFilters(DEFAULT_EVIDENCE_FILTERS)}
            className="rounded-lg border border-vg-border bg-vg-input px-3 py-1.5 text-xs text-vg-muted hover:border-vg-border-hover hover:text-vg-text"
          >
            Clear Filters
          </button>
        </div>

        {/* Multi-filter grid */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <label
              htmlFor="ev-search"
              className="block text-[10px] font-semibold text-vg-muted uppercase"
            >
              Keyword Search
            </label>
            <div className="relative mt-1">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-vg-muted" />
              <input
                id="ev-search"
                type="search"
                value={filters.searchQuery}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, searchQuery: e.target.value }))
                }
                placeholder="Search ID, event, indicator..."
                className="w-full rounded-lg border border-vg-border bg-vg-input py-1.5 pr-3 pl-8 text-xs text-vg-text placeholder-vg-muted/60 focus:border-vg-cyan focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="ev-case-id"
              className="block text-[10px] font-semibold text-vg-muted uppercase"
            >
              Case ID
            </label>
            <input
              id="ev-case-id"
              type="text"
              value={filters.caseIdQuery}
              onChange={(e) =>
                setFilters((f) => ({ ...f, caseIdQuery: e.target.value }))
              }
              placeholder="e.g. TB-2026-0101"
              className="mt-1 w-full rounded-lg border border-vg-border bg-vg-input px-2.5 py-1.5 font-mono text-xs text-vg-cyan placeholder-vg-muted/50 focus:border-vg-cyan focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="ev-risk-filter"
              className="block text-[10px] font-semibold text-vg-muted uppercase"
            >
              Risk Level
            </label>
            <select
              id="ev-risk-filter"
              value={filters.riskLevel}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  riskLevel: e.target.value as 'All' | RiskTier,
                }))
              }
              className="mt-1 w-full rounded-lg border border-vg-border bg-vg-input px-2.5 py-1.5 text-xs text-vg-text focus:border-vg-cyan focus:outline-none"
            >
              {RISK_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="ev-source-filter"
              className="block text-[10px] font-semibold text-vg-muted uppercase"
            >
              Source Module
            </label>
            <select
              id="ev-source-filter"
              value={filters.sourceModule}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  sourceModule: e.target.value as 'All' | EvidenceSourceModule,
                }))
              }
              className="mt-1 w-full rounded-lg border border-vg-border bg-vg-input px-2.5 py-1.5 text-xs text-vg-text focus:border-vg-cyan focus:outline-none"
            >
              {SOURCE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="ev-status-filter"
              className="block text-[10px] font-semibold text-vg-muted uppercase"
            >
              Review Status
            </label>
            <select
              id="ev-status-filter"
              value={filters.reviewStatus}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  reviewStatus: e.target.value as 'All' | EvidenceReviewStatus,
                }))
              }
              className="mt-1 w-full rounded-lg border border-vg-border bg-vg-input px-2.5 py-1.5 text-xs text-vg-text focus:border-vg-cyan focus:outline-none"
            >
              {REVIEW_STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Date range inputs */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-2">
            <label htmlFor="ev-date-from" className="text-[11px] text-vg-muted">
              From Date:
            </label>
            <input
              id="ev-date-from"
              type="date"
              value={filters.dateFrom}
              onChange={(e) => setFilters((f) => ({ ...f, dateFrom: e.target.value }))}
              className="rounded-lg border border-vg-border bg-vg-input px-2.5 py-1 font-mono text-xs text-vg-text focus:border-vg-cyan focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="ev-date-to" className="text-[11px] text-vg-muted">
              To Date:
            </label>
            <input
              id="ev-date-to"
              type="date"
              value={filters.dateTo}
              onChange={(e) => setFilters((f) => ({ ...f, dateTo: e.target.value }))}
              className="rounded-lg border border-vg-border bg-vg-input px-2.5 py-1 font-mono text-xs text-vg-text focus:border-vg-cyan focus:outline-none"
            />
          </div>
        </div>

        {/* Evidence Records Table */}
        <div className="overflow-x-auto rounded-lg border border-vg-border bg-vg-input">
          <table className="min-w-full divide-y divide-vg-border text-left text-xs">
            <thead className="bg-vg-main text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              <tr>
                <th scope="col" className="px-4 py-3">
                  Evidence ID
                </th>
                <th scope="col" className="px-4 py-3">
                  Case / Request ID
                </th>
                <th scope="col" className="px-4 py-3">
                  Module / Source
                </th>
                <th scope="col" className="px-4 py-3">
                  Event Type
                </th>
                <th scope="col" className="px-4 py-3">
                  Risk Level
                </th>
                <th scope="col" className="px-4 py-3">
                  Timestamp
                </th>
                <th scope="col" className="px-4 py-3">
                  Review Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vg-border/80">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-vg-muted">
                    No simulated evidence records match your active filters.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec) => {
                  const isSelected = selectedRecord?.evidenceId === rec.evidenceId;
                  return (
                    <tr
                      key={rec.evidenceId}
                      onClick={() => setSelectedEvidenceId(rec.evidenceId)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-vg-card' : 'hover:bg-vg-panel'
                      }`}
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-mono font-semibold text-vg-cyan">
                        {rec.evidenceId}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-vg-text">
                        {rec.relatedCaseId}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-vg-muted">
                        {rec.sourceModule}
                      </td>
                      <td className="px-4 py-3 font-medium text-vg-text">{rec.eventType}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <RiskBadge tier={rec.riskLevel} score={rec.simulatedRiskScore} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-vg-muted">
                        {rec.timestamp}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <EvidenceReviewBadge status={rec.reviewStatus} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Evidence Detail View */}
      {selectedRecord ? (
        <EvidenceDetailPanel
          key={selectedRecord.evidenceId}
          record={selectedRecord}
          onUpdateReview={handleUpdateReview}
          onAddNote={handleAddNote}
          onExportRecord={(rec, fmt) => handleExport([rec], fmt, rec.evidenceId)}
        />
      ) : null}

      {/* 4. Global Audit Trail */}
      <section className="rounded-xl border border-vg-border bg-vg-panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-vg-border pb-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-vg-text">
                Chronological Audit Trail
              </h2>
              <SimulatedDataBadge label="Simulated Audit Log" />
            </div>
            <p className="mt-0.5 text-xs text-vg-muted">
              Platform-wide simulated audit events across case creation, risk evaluation,
              verification, notes, escalations, and completed reviews.
            </p>
          </div>
          <span className="font-mono text-xs text-vg-cyan">
            {allAuditEvents.length} audit events
          </span>
        </div>

        <div className="mt-4 overflow-x-auto rounded-lg border border-vg-border bg-vg-input">
          <table className="min-w-full divide-y divide-vg-border text-left text-xs">
            <thead className="bg-vg-main text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              <tr>
                <th scope="col" className="px-4 py-3">
                  Timestamp
                </th>
                <th scope="col" className="px-4 py-3">
                  Action
                </th>
                <th scope="col" className="px-4 py-3">
                  Source
                </th>
                <th scope="col" className="px-4 py-3">
                  Case ID
                </th>
                <th scope="col" className="px-4 py-3">
                  Description
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vg-border/80">
              {allAuditEvents.slice(0, 20).map((evt) => (
                <tr key={evt.id} className="hover:bg-vg-panel">
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[11px] text-vg-muted">
                    {evt.timestamp}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5">
                    <span className="rounded border border-vg-border bg-vg-card px-2 py-0.5 text-[11px] font-semibold text-vg-cyan">
                      {evt.action}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-vg-muted">{evt.source}</td>
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono text-vg-text">
                    {evt.relatedCaseId}
                  </td>
                  <td className="px-4 py-2.5 text-vg-text/90">{evt.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
