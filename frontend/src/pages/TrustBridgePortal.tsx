import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangleIcon,
  RiskBadge,
  SearchIcon,
  ShieldIcon,
  SimulatedDataBadge,
  TrustBridgeCaseDetail,
  TrustBridgeStatusBadge,
} from '../components';
import {
  INITIAL_TRUSTBRIDGE_CASES,
  TRUSTBRIDGE_METHODS,
} from '../data/trustBridgeCases';
import type {
  RiskTier,
  TrustBridgeCase,
  TrustBridgeCaseStatus,
  TrustBridgeMethod,
} from '../types';
import {
  appendCaseNote,
  appendSimulatedMethodLog,
  applyCaseStatusUpdate,
  computeTrustBridgeStats,
  createSimulatedTrustBridgeCase,
  suggestNextCaseId,
} from '../utils/trustBridgeHelpers';

const CASES_STORAGE_KEY = 'vaaniguard_trustbridge_cases_v1';

const STATUS_FILTERS: Array<'All' | TrustBridgeCaseStatus> = [
  'All',
  'Pending',
  'Verification passed',
  'Verification failed',
  'Expired',
  'Escalated',
];

const RISK_LEVELS: RiskTier[] = ['Low', 'Medium', 'High', 'Critical'];

function loadCases(): TrustBridgeCase[] {
  try {
    const raw = window.localStorage.getItem(CASES_STORAGE_KEY);
    if (!raw) return INITIAL_TRUSTBRIDGE_CASES;
    const parsed = JSON.parse(raw) as TrustBridgeCase[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : INITIAL_TRUSTBRIDGE_CASES;
  } catch {
    return INITIAL_TRUSTBRIDGE_CASES;
  }
}

export function TrustBridgePortal() {
  const [cases, setCases] = useState<TrustBridgeCase[]>(() => loadCases());
  const [selectedCaseId, setSelectedCaseId] = useState<string>(
    () => cases[0]?.caseId ?? INITIAL_TRUSTBRIDGE_CASES[0].caseId
  );
  const [statusFilter, setStatusFilter] = useState<'All' | TrustBridgeCaseStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Create Verification Case form state
  const [formCaseId, setFormCaseId] = useState(() => suggestNextCaseId(cases));
  const [formRelatedRef, setFormRelatedRef] = useState('INT-01 · Simulated Call');
  const [formCustomerAlias, setFormCustomerAlias] = useState(
    'Fictional Customer — Asha Nair'
  );
  const [formRiskLevel, setFormRiskLevel] = useState<RiskTier>('High');
  const [formVoiceScore, setFormVoiceScore] = useState(74);
  const [formRequestedAction, setFormRequestedAction] = useState(
    'Register New External Beneficiary'
  );
  const [formReason, setFormReason] = useState(
    'Sensitive banking action requires independent verification under bank policy.'
  );
  const [formMethod, setFormMethod] = useState<TrustBridgeMethod>(TRUSTBRIDGE_METHODS[0]);
  const [formStatus, setFormStatus] = useState<TrustBridgeCaseStatus>('Pending');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CASES_STORAGE_KEY, JSON.stringify(cases));
    } catch {
      // Ignore storage quota or restricted-mode errors.
    }
  }, [cases]);

  const stats = useMemo(() => computeTrustBridgeStats(cases), [cases]);

  const filteredCases = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return cases.filter((item) => {
      const matchesStatus =
        statusFilter === 'All' || item.customerVerificationStatus === statusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;
      return (
        item.caseId.toLowerCase().includes(query) ||
        item.relatedRequestRef.toLowerCase().includes(query) ||
        item.customerAlias.toLowerCase().includes(query) ||
        item.requestedAction.toLowerCase().includes(query)
      );
    });
  }, [cases, statusFilter, searchQuery]);

  const selectedCase = useMemo(
    () => cases.find((item) => item.caseId === selectedCaseId) ?? cases[0] ?? null,
    [cases, selectedCaseId]
  );

  const handleCreateCase = () => {
    const trimmedId = formCaseId.trim();
    if (!trimmedId) {
      setFormError('Case ID is required.');
      return;
    }
    if (cases.some((c) => c.caseId.toLowerCase() === trimmedId.toLowerCase())) {
      setFormError(`Case ID "${trimmedId}" already exists. Choose a unique ID.`);
      return;
    }
    if (!formRelatedRef.trim() || !formRequestedAction.trim() || !formReason.trim()) {
      setFormError('Related request, requested banking action, and reason are required.');
      return;
    }

    setFormError(null);
    const created = createSimulatedTrustBridgeCase({
      caseId: trimmedId,
      relatedRequestRef: formRelatedRef,
      customerAlias: formCustomerAlias,
      accountSegment: 'Retail Priority',
      riskLevel: formRiskLevel,
      simulatedVoiceScore: formVoiceScore,
      requestedAction: formRequestedAction,
      verificationReason: formReason,
      customerVerificationStatus: formStatus,
      verificationMethod: formMethod,
    });

    const nextCases = [created, ...cases];
    setCases(nextCases);
    setSelectedCaseId(created.caseId);
    setFormCaseId(suggestNextCaseId(nextCases));
    setShowCreateForm(false);
  };

  const handleUpdateStatus = (
    caseId: string,
    nextStatus: TrustBridgeCaseStatus,
    nextMethod: TrustBridgeMethod,
    reason: string
  ) => {
    setCases((prev) =>
      prev.map((item) =>
        item.caseId === caseId
          ? applyCaseStatusUpdate(item, nextStatus, nextMethod, reason)
          : item
      )
    );
  };

  const handleSimulateMethod = (caseId: string, method: TrustBridgeMethod) => {
    setCases((prev) =>
      prev.map((item) =>
        item.caseId === caseId ? appendSimulatedMethodLog(item, method) : item
      )
    );
  };

  const handleAddNote = (caseId: string, text: string) => {
    setCases((prev) =>
      prev.map((item) => (item.caseId === caseId ? appendCaseNote(item, text) : item))
    );
  };

  const handleResetDemoCases = () => {
    setCases(INITIAL_TRUSTBRIDGE_CASES);
    setSelectedCaseId(INITIAL_TRUSTBRIDGE_CASES[0].caseId);
    setFormCaseId(suggestNextCaseId(INITIAL_TRUSTBRIDGE_CASES));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-vg-text">
              TrustBridge Verification Portal
            </h1>
            <SimulatedDataBadge label="Simulated Workflow Only" />
          </div>
          <p className="mt-1 text-sm text-vg-muted">
            Independent customer verification workflow simulator enforcing bank-approved
            out-of-band controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            className="rounded-lg border border-vg-cyan/55 bg-vg-card px-3.5 py-2 text-xs font-semibold text-vg-cyan transition-colors hover:border-vg-cyan"
          >
            {showCreateForm ? 'Close Case Form' : '+ Create Verification Case'}
          </button>
          <button
            type="button"
            onClick={handleResetDemoCases}
            className="rounded-lg border border-vg-border bg-vg-panel px-3 py-2 text-xs font-medium text-vg-muted transition-colors hover:border-vg-border-hover hover:text-vg-text"
          >
            Reset Demo Cases
          </button>
        </div>
      </div>

      {/* 6. Safety & Trust Rules Panel */}
      <section
        aria-label="TrustBridge safety and trust rules"
        className="rounded-xl border border-vg-border bg-vg-panel p-4"
      >
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-vg-border bg-vg-card text-vg-cyan">
            <ShieldIcon className="h-4 w-4" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-semibold text-vg-text">
              TrustBridge Safety &amp; Trust Policy (Simulated Environment — No Live Systems
              Connected)
            </p>
            <div className="mt-2 grid gap-2 text-[11px] text-vg-muted sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-lg border border-vg-border bg-vg-input px-3 py-2">
                Voice alone and voice-risk scores never establish customer identity.
              </div>
              <div className="rounded-lg border border-vg-border bg-vg-input px-3 py-2">
                Sensitive actions require independent verification using pre-registered bank
                directories—never caller-supplied contact info.
              </div>
              <div className="rounded-lg border border-vg-border bg-vg-input px-3 py-2">
                All actions are local simulations: no real OTPs, SMS, push notifications, or
                banking transactions are executed.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1. Verification Dashboard (5 KPI cards) */}
      <section aria-label="Verification case overview">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <article className="rounded-xl border border-vg-border border-t-2 border-t-vg-cyan bg-vg-card p-4">
            <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              Total Cases
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-vg-text tabular-nums">
              {stats.total}
            </p>
            <p className="mt-1 text-[11px] text-vg-muted">Simulated verification queue</p>
          </article>

          <article className="rounded-xl border border-vg-border border-t-2 border-t-vg-blue bg-vg-card p-4">
            <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              Pending Cases
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-vg-cyan tabular-nums">
              {stats.pending}
            </p>
            <p className="mt-1 text-[11px] text-vg-muted">Awaiting independent verify</p>
          </article>

          <article className="rounded-xl border border-vg-border border-t-2 border-t-emerald-400/90 bg-vg-card p-4">
            <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              Passed Cases
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-emerald-300 tabular-nums">
              {stats.passed}
            </p>
            <p className="mt-1 text-[11px] text-vg-muted">Verification passed</p>
          </article>

          <article className="rounded-xl border border-vg-border border-t-2 border-t-rose-500/90 bg-vg-card p-4">
            <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              Failed or Expired
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-rose-300 tabular-nums">
              {stats.failedOrExpired}
            </p>
            <p className="mt-1 text-[11px] text-vg-muted">Blocked / timed out</p>
          </article>

          <article className="rounded-xl border border-vg-border border-t-2 border-t-amber-400/90 bg-vg-card p-4">
            <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              Escalated Cases
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-amber-300 tabular-nums">
              {stats.escalated}
            </p>
            <p className="mt-1 text-[11px] text-vg-muted">Senior analyst review</p>
          </article>
        </div>
      </section>

      {/* 2. Create Verification Case Form */}
      {showCreateForm ? (
        <section
          aria-label="Create simulated verification case"
          className="rounded-xl border border-vg-cyan/40 bg-vg-panel p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-vg-border pb-3">
            <div>
              <h2 className="text-base font-semibold text-vg-text">
                Create Fictional Verification Case
              </h2>
              <p className="text-xs text-vg-muted">
                Simulate opening an independent verification record linked to a flagged call or
                request.
              </p>
            </div>
            <SimulatedDataBadge label="Simulated Record" />
          </div>

          <div className="flex items-start gap-2.5 rounded-lg border border-amber-400/25 bg-vg-input p-3">
            <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <p className="text-[11px] text-vg-muted">
              Never enter caller-provided contact numbers as the verification target. Use only
              independently verified bank directory channels.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label
                htmlFor="create-case-id"
                className="block text-[11px] font-semibold text-vg-muted uppercase"
              >
                Case ID
              </label>
              <input
                id="create-case-id"
                type="text"
                value={formCaseId}
                onChange={(e) => setFormCaseId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-vg-border bg-vg-input px-3 py-2 font-mono text-xs text-vg-cyan focus:border-vg-cyan focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="create-related-ref"
                className="block text-[11px] font-semibold text-vg-muted uppercase"
              >
                Related Simulated Call / Request
              </label>
              <input
                id="create-related-ref"
                type="text"
                value={formRelatedRef}
                onChange={(e) => setFormRelatedRef(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-vg-border bg-vg-input px-3 py-2 text-xs text-vg-text focus:border-vg-cyan focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="create-customer-alias"
                className="block text-[11px] font-semibold text-vg-muted uppercase"
              >
                Fictional Customer Alias
              </label>
              <input
                id="create-customer-alias"
                type="text"
                value={formCustomerAlias}
                onChange={(e) => setFormCustomerAlias(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-vg-border bg-vg-input px-3 py-2 text-xs text-vg-text focus:border-vg-cyan focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="create-risk-level"
                className="block text-[11px] font-semibold text-vg-muted uppercase"
              >
                Risk Level &amp; Simulated Score
              </label>
              <div className="mt-1.5 flex gap-2">
                <select
                  id="create-risk-level"
                  value={formRiskLevel}
                  onChange={(e) => setFormRiskLevel(e.target.value as RiskTier)}
                  className="flex-1 rounded-lg border border-vg-border bg-vg-input px-3 py-2 text-xs text-vg-text focus:border-vg-cyan focus:outline-none"
                >
                  {RISK_LEVELS.map((tier) => (
                    <option key={tier} value={tier}>
                      {tier}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={formVoiceScore}
                  onChange={(e) =>
                    setFormVoiceScore(
                      Math.max(0, Math.min(100, Number(e.target.value) || 0))
                    )
                  }
                  aria-label="Simulated voice score"
                  className="w-20 rounded-lg border border-vg-border bg-vg-input px-2.5 py-2 text-right font-mono text-xs text-vg-cyan focus:border-vg-cyan focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="create-method"
                className="block text-[11px] font-semibold text-vg-muted uppercase"
              >
                Simulated Verification Method
              </label>
              <select
                id="create-method"
                value={formMethod}
                onChange={(e) => setFormMethod(e.target.value as TrustBridgeMethod)}
                className="mt-1.5 w-full rounded-lg border border-vg-border bg-vg-input px-3 py-2 text-xs text-vg-text focus:border-vg-cyan focus:outline-none"
              >
                {TRUSTBRIDGE_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="create-status"
                className="block text-[11px] font-semibold text-vg-muted uppercase"
              >
                Customer Verification Status
              </label>
              <select
                id="create-status"
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as TrustBridgeCaseStatus)}
                className="mt-1.5 w-full rounded-lg border border-vg-border bg-vg-input px-3 py-2 text-xs text-vg-text focus:border-vg-cyan focus:outline-none"
              >
                {STATUS_FILTERS.filter((s) => s !== 'All').map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="create-action"
                className="block text-[11px] font-semibold text-vg-muted uppercase"
              >
                Requested Banking Action
              </label>
              <input
                id="create-action"
                type="text"
                value={formRequestedAction}
                onChange={(e) => setFormRequestedAction(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-vg-border bg-vg-input px-3 py-2 text-xs text-vg-text focus:border-vg-cyan focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="create-reason"
                className="block text-[11px] font-semibold text-vg-muted uppercase"
              >
                Reason Verification Is Required
              </label>
              <input
                id="create-reason"
                type="text"
                value={formReason}
                onChange={(e) => setFormReason(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-vg-border bg-vg-input px-3 py-2 text-xs text-vg-text focus:border-vg-cyan focus:outline-none"
              />
            </div>
          </div>

          {formError ? <p className="text-xs text-rose-300">{formError}</p> : null}

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="rounded-lg border border-vg-border bg-vg-input px-4 py-2 text-xs text-vg-muted hover:text-vg-text"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCreateCase}
              className="rounded-lg border border-vg-cyan/55 bg-vg-card px-4 py-2 text-xs font-semibold text-vg-cyan hover:border-vg-cyan"
            >
              Create Simulated Case
            </button>
          </div>
        </section>
      ) : null}

      {/* Main Split Workspace: Case Queue + Case Details */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Left: Case Queue */}
        <section className="rounded-xl border border-vg-border bg-vg-panel p-5 space-y-4 xl:col-span-5">
          <div>
            <h2 className="text-base font-semibold text-vg-text">
              Verification Cases ({filteredCases.length})
            </h2>
            <p className="mt-0.5 text-xs text-vg-muted">
              Select a simulated case to manage method, workflow status, notes, and history.
            </p>
          </div>

          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-vg-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search case ID, action, alias..."
              aria-label="Search verification cases"
              className="w-full rounded-lg border border-vg-border bg-vg-input py-2 pr-3 pl-9 text-xs text-vg-text placeholder-vg-muted/60 focus:border-vg-cyan focus:outline-none"
            />
          </div>

          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Filter verification cases by status"
          >
            {STATUS_FILTERS.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    active
                      ? 'border-vg-cyan/50 bg-vg-card text-vg-cyan'
                      : 'border-vg-border bg-vg-input text-vg-muted hover:border-vg-border-hover hover:text-vg-text'
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
            {filteredCases.length === 0 ? (
              <p className="rounded-lg border border-vg-border bg-vg-input p-5 text-center text-xs text-vg-muted">
                No simulated cases match your filter.
              </p>
            ) : (
              filteredCases.map((item) => {
                const isSelected = selectedCase?.caseId === item.caseId;
                return (
                  <button
                    key={item.caseId}
                    type="button"
                    onClick={() => setSelectedCaseId(item.caseId)}
                    className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                      isSelected
                        ? 'border-vg-cyan/60 bg-vg-card'
                        : 'border-vg-border bg-vg-input hover:border-vg-border-hover hover:bg-vg-card/70'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-vg-cyan">
                        {item.caseId}
                      </span>
                      <TrustBridgeStatusBadge status={item.customerVerificationStatus} />
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-vg-text">
                      {item.requestedAction}
                    </p>
                    <p className="mt-0.5 text-[11px] text-vg-muted">
                      {item.customerAlias} · {item.relatedRequestRef}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-vg-border pt-2">
                      <RiskBadge tier={item.riskLevel} score={item.simulatedVoiceScore} />
                      <span className="text-[11px] text-vg-muted">{item.updatedAt}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Right: Selected Case Details */}
        <div className="xl:col-span-7">
          {selectedCase ? (
            <TrustBridgeCaseDetail
              key={selectedCase.caseId}
              activeCase={selectedCase}
              onUpdateStatus={handleUpdateStatus}
              onSimulateMethod={handleSimulateMethod}
              onAddNote={handleAddNote}
            />
          ) : (
            <div className="rounded-xl border border-vg-border bg-vg-panel p-8 text-center text-xs text-vg-muted">
              Select or create a verification case to view its details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
