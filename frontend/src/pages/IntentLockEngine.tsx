import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangleIcon,
  IntentDecisionBadge,
  NumberSliderField,
  RiskBadge,
  SimulatedDataBadge,
} from '../components';
import {
  INITIAL_INTENTLOCK_AUDIT_LOG,
  INTENTLOCK_SCENARIOS,
} from '../data/intentLockScenarios';
import type {
  CallerVerificationState,
  IntentLockAuditEntry,
  IntentLockDecision,
  IntentLockPolicyConfig,
  IntentLockRequestScenario,
} from '../types';
import { formatInr, formatInrCompact } from '../utils/fraudLoss';
import {
  DEFAULT_POLICY_CONFIG,
  evaluateIntentLockPolicy,
} from '../utils/intentLockEngine';

const AUDIT_STORAGE_KEY = 'vaaniguard_intentlock_audit_v1';

const VERIFICATION_STATES: CallerVerificationState[] = [
  'Unverified',
  'Partial KBA Only',
  'Verified (Bank-Approved)',
];

const DECISION_OPTIONS: IntentLockDecision[] = [
  'Allow under normal bank policy',
  'Require independent verification',
  'Hold for additional review',
  'Escalate to human fraud analysts',
];

function loadAuditLog(): IntentLockAuditEntry[] {
  try {
    const raw = window.localStorage.getItem(AUDIT_STORAGE_KEY);
    if (!raw) return INITIAL_INTENTLOCK_AUDIT_LOG;
    const parsed = JSON.parse(raw) as IntentLockAuditEntry[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : INITIAL_INTENTLOCK_AUDIT_LOG;
  } catch {
    return INITIAL_INTENTLOCK_AUDIT_LOG;
  }
}

export function IntentLockEngine() {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    INTENTLOCK_SCENARIOS[0].id
  );
  const [activeRequest, setActiveRequest] = useState<IntentLockRequestScenario>(
    INTENTLOCK_SCENARIOS[0]
  );
  const [policyConfig, setPolicyConfig] =
    useState<IntentLockPolicyConfig>(DEFAULT_POLICY_CONFIG);
  const [auditLog, setAuditLog] = useState<IntentLockAuditEntry[]>(() => loadAuditLog());
  const [analystOverride, setAnalystOverride] = useState<IntentLockDecision | null>(null);
  const [analystNotes, setAnalystNotes] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(auditLog));
    } catch {
      // Ignore storage quota or restricted-mode errors.
    }
  }, [auditLog]);

  const evaluation = useMemo(
    () =>
      evaluateIntentLockPolicy(
        {
          intentCategory: activeRequest.intentCategory,
          verificationStatus: activeRequest.verificationStatus,
          neuroCallRiskScore: activeRequest.neuroCallRiskScore,
          transactionValueInr: activeRequest.transactionValueInr,
          unusualIndicators: activeRequest.unusualIndicators,
        },
        policyConfig
      ),
    [activeRequest, policyConfig]
  );

  const analystDecision = analystOverride ?? evaluation.decision;

  // Executive Overview counts derived from Decision Audit Trail
  const overviewCounts = useMemo(() => {
    const total = auditLog.length;
    const allowed = auditLog.filter(
      (e) => e.analystFinalDecision === 'Allow under normal bank policy'
    ).length;
    const verify = auditLog.filter(
      (e) => e.analystFinalDecision === 'Require independent verification'
    ).length;
    const held = auditLog.filter(
      (e) => e.analystFinalDecision === 'Hold for additional review'
    ).length;
    const escalated = auditLog.filter(
      (e) => e.analystFinalDecision === 'Escalate to human fraud analysts'
    ).length;
    return { total, allowed, verify, held, escalated };
  }, [auditLog]);

  const handleSelectScenario = (scenario: IntentLockRequestScenario) => {
    setSelectedScenarioId(scenario.id);
    setActiveRequest({ ...scenario, unusualIndicators: [...scenario.unusualIndicators] });
    setAnalystOverride(null);
  };

  const handleResetScenario = () => {
    const base =
      INTENTLOCK_SCENARIOS.find((s) => s.id === selectedScenarioId) ??
      INTENTLOCK_SCENARIOS[0];
    setActiveRequest({ ...base, unusualIndicators: [...base.unusualIndicators] });
    setAnalystOverride(null);
  };

  const handleRecordDecision = () => {
    const nowLabel = new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const isOverride = analystDecision !== evaluation.decision;
    const newEntry: IntentLockAuditEntry = {
      id: `IL-AUD-${Date.now().toString().slice(-6)}`,
      timestamp: nowLabel,
      requestCode: activeRequest.code,
      intentCategory: activeRequest.intentCategory,
      callerAlias: activeRequest.callerAlias,
      transactionValueInr: activeRequest.transactionValueInr,
      neuroCallRiskScore: activeRequest.neuroCallRiskScore,
      engineDecision: evaluation.decision,
      analystFinalDecision: analystDecision,
      triggeredRuleIds: evaluation.triggeredRules.map((r) => r.id),
      analystNotes:
        analystNotes.trim() ||
        (isOverride
          ? `Analyst overrode engine recommendation (${evaluation.decision}) after manual review.`
          : `Analyst confirmed engine recommendation (${evaluation.decision}).`),
      isOverride,
    };
    setAuditLog((prev) => [newEntry, ...prev].slice(0, 25));
    setAnalystNotes('');
    setAnalystOverride(null);
  };

  const handleResetAuditLog = () => {
    setAuditLog(INITIAL_INTENTLOCK_AUDIT_LOG);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-vg-text">
              IntentLock Policy &amp; Risk Engine
            </h1>
            <SimulatedDataBadge label="Simulated Policy Engine" />
          </div>
          <p className="mt-1 text-sm text-vg-muted">
            Transparent rule-based banking transaction-intent evaluator combining simulated voice
            telemetry, verification posture, and analyst governance.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setPolicyConfig(DEFAULT_POLICY_CONFIG);
            handleResetScenario();
          }}
          className="self-start rounded-lg border border-vg-border bg-vg-panel px-3.5 py-2 text-xs font-semibold text-vg-text transition-colors hover:border-vg-cyan/50 hover:text-vg-cyan lg:self-auto"
        >
          Reset Policy &amp; Scenario
        </button>
      </div>

      {/* Simulation Disclosure */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-400/25 bg-vg-panel px-4 py-3.5">
        <AlertTriangleIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
        <p className="text-xs leading-relaxed text-vg-muted">
          <span className="font-semibold text-amber-300">
            Simulated Banking Policy Environment:
          </span>{' '}
          All banking requests, customer aliases, transaction values, and NeuroCall risk scores are
          fictional. Automated policy outputs assist human analysts—never substitute for
          bank-approved independent verification.
        </p>
      </div>

      {/* 1. Executive Overview (5 cards) */}
      <section aria-label="IntentLock executive overview">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <article className="rounded-xl border border-vg-border border-t-2 border-t-vg-cyan bg-vg-card p-4">
            <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              Evaluated Requests
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-vg-text tabular-nums">
              {overviewCounts.total}
            </p>
            <p className="mt-1 text-[11px] text-vg-muted">Simulated audit records</p>
          </article>

          <article className="rounded-xl border border-vg-border border-t-2 border-t-emerald-400/90 bg-vg-card p-4">
            <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              Allowed Normally
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-emerald-300 tabular-nums">
              {overviewCounts.allowed}
            </p>
            <p className="mt-1 text-[11px] text-vg-muted">Normal bank policy</p>
          </article>

          <article className="rounded-xl border border-vg-border border-t-2 border-t-vg-blue bg-vg-card p-4">
            <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              Extra Verification
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-vg-cyan tabular-nums">
              {overviewCounts.verify}
            </p>
            <p className="mt-1 text-[11px] text-vg-muted">Independent verify required</p>
          </article>

          <article className="rounded-xl border border-vg-border border-t-2 border-t-amber-400/90 bg-vg-card p-4">
            <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              Placed on Hold
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-amber-300 tabular-nums">
              {overviewCounts.held}
            </p>
            <p className="mt-1 text-[11px] text-vg-muted">Additional review hold</p>
          </article>

          <article className="rounded-xl border border-vg-border border-t-2 border-t-rose-500/90 bg-vg-card p-4">
            <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              Escalated Review
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-rose-300 tabular-nums">
              {overviewCounts.escalated}
            </p>
            <p className="mt-1 text-[11px] text-vg-muted">Human fraud analysts</p>
          </article>
        </div>
      </section>

      {/* 2. Intent Classification Scenario Selector (8 Scenarios) */}
      <section className="rounded-xl border border-vg-border bg-vg-panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-vg-text">
              Intent Classification Library (8 Fictional Requests)
            </h2>
            <p className="mt-0.5 text-xs text-vg-muted">
              Select any banking intent scenario to inspect policy evaluation and simulate analyst
              controls.
            </p>
          </div>
          <SimulatedDataBadge label="8 Intent Categories" />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {INTENTLOCK_SCENARIOS.map((scenario) => {
            const isSelected = scenario.id === selectedScenarioId;
            return (
              <button
                key={scenario.id}
                type="button"
                onClick={() => handleSelectScenario(scenario)}
                className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors ${
                  isSelected
                    ? 'border-vg-cyan/60 bg-vg-card'
                    : 'border-vg-border bg-vg-input hover:border-vg-border-hover hover:bg-vg-card/70'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-vg-cyan">
                      {scenario.code}
                    </span>
                    <span className="font-mono text-[11px] text-vg-muted">
                      Risk {scenario.neuroCallRiskScore}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-semibold text-vg-text">
                    {scenario.intentCategory}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-vg-muted">
                    {scenario.requestedAction}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-vg-border pt-2 text-[11px]">
                  <span className="text-vg-muted">{scenario.verificationStatus}</span>
                  <span className="font-mono text-vg-cyan">
                    {scenario.transactionValueInr > 0
                      ? formatInrCompact(scenario.transactionValueInr)
                      : 'Non-Monetary'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3, 4, 5 & 6. Interactive Evaluator + Policy Rules + Decision Explanation + Analyst Review */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Left column: Request Details + Interactive Parameter Tweaks + Configurable Policy Rules */}
        <div className="space-y-6 xl:col-span-5">
          {/* Interactive Request Evaluator */}
          <section className="rounded-xl border border-vg-border bg-vg-panel p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-vg-border pb-3">
              <div>
                <h2 className="text-base font-semibold text-vg-text">
                  Interactive Request Evaluator
                </h2>
                <p className="text-xs text-vg-muted">
                  Inspect or adjust fictional request attributes in real time.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetScenario}
                className="rounded border border-vg-border bg-vg-input px-2.5 py-1 text-[11px] text-vg-muted hover:text-vg-text"
              >
                Reset Request
              </button>
            </div>

            <div className="rounded-xl border border-vg-border bg-vg-card p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-vg-cyan">
                  {activeRequest.code} · {activeRequest.intentCategory}
                </span>
                <RiskBadge
                  tier={evaluation.riskTier}
                  score={activeRequest.neuroCallRiskScore}
                />
              </div>
              <p className="text-sm font-semibold text-vg-text">{activeRequest.title}</p>
              <p className="text-xs text-vg-muted">{activeRequest.summaryNotes}</p>

              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-vg-border pt-2.5 text-[11px]">
                <div>
                  <span className="text-vg-muted">Fictional Caller:</span>
                  <p className="font-medium text-vg-text">{activeRequest.callerAlias}</p>
                </div>
                <div>
                  <span className="text-vg-muted">Segment / Channel:</span>
                  <p className="font-medium text-vg-text">
                    {activeRequest.accountSegment} · {activeRequest.channel}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-vg-border bg-vg-input p-2.5 text-xs">
                <span className="text-[11px] font-semibold text-vg-muted uppercase">
                  Requested Banking Action
                </span>
                <p className="mt-0.5 font-medium text-vg-text">
                  {activeRequest.requestedAction}
                </p>
              </div>
            </div>

            {/* Editable verification status, risk score, transaction value */}
            <div>
              <label
                htmlFor="il-verification-status"
                className="block text-[11px] font-semibold text-vg-muted uppercase"
              >
                Simulated Caller Verification Status
              </label>
              <select
                id="il-verification-status"
                value={activeRequest.verificationStatus}
                onChange={(e) =>
                  setActiveRequest((prev) => ({
                    ...prev,
                    verificationStatus: e.target.value as CallerVerificationState,
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-vg-border bg-vg-input px-3 py-2 text-xs text-vg-text focus:border-vg-cyan focus:outline-none"
              >
                {VERIFICATION_STATES.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
            </div>

            <NumberSliderField
              id="il-risk-score"
              label="NeuroCall Simulated Risk Score"
              description="Adjust simulated voice-fraud risk score to test policy thresholds."
              value={activeRequest.neuroCallRiskScore}
              min={0}
              max={100}
              step={1}
              unitLabel="/100"
              formattedHelper={`Tier: ${evaluation.riskTier}`}
              onChange={(val) =>
                setActiveRequest((prev) => ({ ...prev, neuroCallRiskScore: val }))
              }
            />

            <NumberSliderField
              id="il-tx-value"
              label="Transaction Value (INR)"
              description="Monetary exposure attached to this banking request (₹0 if credential/enquiry)."
              value={activeRequest.transactionValueInr}
              min={0}
              max={3_000_000}
              step={10_000}
              unitLabel="INR"
              formattedHelper={formatInr(activeRequest.transactionValueInr)}
              onChange={(val) =>
                setActiveRequest((prev) => ({ ...prev, transactionValueInr: val }))
              }
            />

            {/* Unusual Request Indicators */}
            <div className="rounded-xl border border-vg-border bg-vg-card p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-vg-text">
                  Unusual Request Indicators ({activeRequest.unusualIndicators.length})
                </p>
                {activeRequest.unusualIndicators.length > 0 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setActiveRequest((prev) => ({ ...prev, unusualIndicators: [] }))
                    }
                    className="text-[11px] text-vg-cyan hover:underline"
                  >
                    Clear Indicators
                  </button>
                ) : null}
              </div>

              {activeRequest.unusualIndicators.length === 0 ? (
                <p className="mt-2 text-xs text-vg-muted">
                  No unusual behavioral or channel indicators active on this request.
                </p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {activeRequest.unusualIndicators.map((indicator) => (
                    <li
                      key={indicator}
                      className="flex items-center justify-between gap-2 rounded-lg border border-vg-border bg-vg-input px-3 py-1.5 text-xs text-amber-200"
                    >
                      <span>{indicator}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveRequest((prev) => ({
                            ...prev,
                            unusualIndicators: prev.unusualIndicators.filter(
                              (item) => item !== indicator
                            ),
                          }))
                        }
                        className="text-[11px] text-vg-muted hover:text-vg-text"
                        aria-label={`Remove ${indicator}`}
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* Configurable Policy Rules */}
          <section className="rounded-xl border border-vg-border bg-vg-panel p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-vg-border pb-3">
              <div>
                <h2 className="text-base font-semibold text-vg-text">
                  Configurable Policy Thresholds
                </h2>
                <p className="text-xs text-vg-muted">
                  Adjust bank risk thresholds and inspect live rule triggers.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPolicyConfig(DEFAULT_POLICY_CONFIG)}
                className="rounded border border-vg-border bg-vg-input px-2.5 py-1 text-[11px] text-vg-muted hover:text-vg-text"
              >
                Defaults
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-vg-border bg-vg-card p-3">
                <label
                  htmlFor="pol-verify"
                  className="block text-[11px] font-semibold text-vg-muted"
                >
                  Verify Threshold (Score ≥)
                </label>
                <input
                  id="pol-verify"
                  type="number"
                  min={10}
                  max={80}
                  value={policyConfig.verifyRiskThreshold}
                  onChange={(e) =>
                    setPolicyConfig((p) => ({
                      ...p,
                      verifyRiskThreshold: Math.max(10, Math.min(80, Number(e.target.value) || 0)),
                    }))
                  }
                  className="mt-1.5 w-full rounded border border-vg-border bg-vg-input px-2.5 py-1.5 font-mono text-xs text-vg-cyan focus:border-vg-cyan focus:outline-none"
                />
              </div>

              <div className="rounded-lg border border-vg-border bg-vg-card p-3">
                <label
                  htmlFor="pol-hold"
                  className="block text-[11px] font-semibold text-vg-muted"
                >
                  Hold Threshold (Score ≥)
                </label>
                <input
                  id="pol-hold"
                  type="number"
                  min={20}
                  max={90}
                  value={policyConfig.holdRiskThreshold}
                  onChange={(e) =>
                    setPolicyConfig((p) => ({
                      ...p,
                      holdRiskThreshold: Math.max(20, Math.min(90, Number(e.target.value) || 0)),
                    }))
                  }
                  className="mt-1.5 w-full rounded border border-vg-border bg-vg-input px-2.5 py-1.5 font-mono text-xs text-vg-cyan focus:border-vg-cyan focus:outline-none"
                />
              </div>

              <div className="rounded-lg border border-vg-border bg-vg-card p-3">
                <label
                  htmlFor="pol-escalate"
                  className="block text-[11px] font-semibold text-vg-muted"
                >
                  Escalate Threshold (Score ≥)
                </label>
                <input
                  id="pol-escalate"
                  type="number"
                  min={50}
                  max={99}
                  value={policyConfig.escalateRiskThreshold}
                  onChange={(e) =>
                    setPolicyConfig((p) => ({
                      ...p,
                      escalateRiskThreshold: Math.max(
                        50,
                        Math.min(99, Number(e.target.value) || 0)
                      ),
                    }))
                  }
                  className="mt-1.5 w-full rounded border border-vg-border bg-vg-input px-2.5 py-1.5 font-mono text-xs text-vg-cyan focus:border-vg-cyan focus:outline-none"
                />
              </div>

              <div className="rounded-lg border border-vg-border bg-vg-card p-3">
                <label
                  htmlFor="pol-highval"
                  className="block text-[11px] font-semibold text-vg-muted"
                >
                  High-Value Limit (INR)
                </label>
                <input
                  id="pol-highval"
                  type="number"
                  min={50_000}
                  max={5_000_000}
                  step={50_000}
                  value={policyConfig.highValueThresholdInr}
                  onChange={(e) =>
                    setPolicyConfig((p) => ({
                      ...p,
                      highValueThresholdInr: Math.max(
                        50_000,
                        Math.min(5_000_000, Number(e.target.value) || 50_000)
                      ),
                    }))
                  }
                  className="mt-1.5 w-full rounded border border-vg-border bg-vg-input px-2.5 py-1.5 font-mono text-xs text-vg-cyan focus:border-vg-cyan focus:outline-none"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-vg-border bg-vg-card p-3 text-xs">
              <input
                type="checkbox"
                checked={policyConfig.protectSensitiveIntentsWithoutAuth}
                onChange={(e) =>
                  setPolicyConfig((p) => ({
                    ...p,
                    protectSensitiveIntentsWithoutAuth: e.target.checked,
                  }))
                }
                className="mt-0.5 accent-cyan-400"
              />
              <span className="text-vg-text">
                Require independent verification for sensitive intents regardless of low voice-risk
                score (recommended policy).
              </span>
            </label>
          </section>
        </div>

        {/* Right column: Policy Decision + Triggered Rule Explanation + Analyst Review */}
        <div className="space-y-6 xl:col-span-7">
          {/* Decision Engine Output Banner */}
          <section className="rounded-xl border border-vg-border bg-vg-panel p-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-vg-border pb-4">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-vg-cyan uppercase">
                  IntentLock Engine Recommendation
                </p>
                <h2 className="mt-1 text-lg font-bold text-vg-text">{evaluation.decision}</h2>
                <p className="mt-1 text-xs text-vg-muted">{evaluation.explanationSummary}</p>
              </div>
              <IntentDecisionBadge decision={evaluation.decision} />
            </div>

            {/* Applicable & Triggered Policy Rules */}
            <div className="mt-4">
              <h3 className="text-xs font-semibold tracking-wider text-vg-muted uppercase">
                Applicable Policy Rules &amp; Explanation
              </h3>

              <div className="mt-3 space-y-2.5">
                {evaluation.allRules.map((rule) => (
                  <article
                    key={rule.id}
                    className={`rounded-xl border p-3.5 transition-colors ${
                      rule.triggered
                        ? 'border-vg-cyan/40 bg-vg-card'
                        : 'border-vg-border bg-vg-input opacity-75'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold text-vg-cyan">
                          {rule.id}
                        </span>
                        <span className="text-xs font-semibold text-vg-text">{rule.name}</span>
                      </div>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          rule.triggered
                            ? 'border-amber-400/35 bg-amber-500/10 text-amber-300'
                            : 'border-vg-border bg-vg-card text-vg-muted'
                        }`}
                      >
                        {rule.triggered ? 'Triggered' : 'Clear'}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-vg-muted">
                      Rule Condition: {rule.conditionSummary}
                    </p>
                    <p className="mt-1 text-xs text-vg-text/90">{rule.reason}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* Analyst Interface */}
          <section className="rounded-xl border border-vg-border bg-vg-panel p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-vg-border pb-3">
              <div>
                <h2 className="text-base font-semibold text-vg-text">
                  Analyst Review &amp; Final Decision
                </h2>
                <p className="text-xs text-vg-muted">
                  Human analysts review triggered rules and record the final banking action.
                </p>
              </div>
              <SimulatedDataBadge label="Human Governance" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="analyst-final-decision"
                  className="block text-xs font-semibold text-vg-text"
                >
                  Final Analyst Decision
                </label>
                <select
                  id="analyst-final-decision"
                  value={analystDecision}
                  onChange={(e) => {
                    const next = e.target.value as IntentLockDecision;
                    setAnalystOverride(next === evaluation.decision ? null : next);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-vg-border bg-vg-input px-3 py-2 text-xs text-vg-text focus:border-vg-cyan focus:outline-none"
                >
                  {DECISION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                {analystDecision !== evaluation.decision ? (
                  <p className="mt-1.5 text-[11px] text-amber-300">
                    Override active: differs from engine recommendation ({evaluation.decision}).
                  </p>
                ) : null}
              </div>

              <div className="rounded-lg border border-vg-border bg-vg-card p-3 text-xs">
                <p className="text-[11px] text-vg-muted uppercase">Review Snapshot</p>
                <p className="mt-1 font-medium text-vg-text">
                  {activeRequest.code} · {activeRequest.intentCategory}
                </p>
                <p className="mt-0.5 text-[11px] text-vg-cyan">
                  Triggered: {evaluation.triggeredRules.map((r) => r.id).join(', ')}
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="il-analyst-notes"
                className="block text-xs font-semibold text-vg-text"
              >
                Analyst Justification &amp; Verification Notes
              </label>
              <textarea
                id="il-analyst-notes"
                rows={2}
                value={analystNotes}
                onChange={(e) => setAnalystNotes(e.target.value)}
                placeholder="Document why you confirmed or overrode the policy decision..."
                className="mt-1.5 w-full rounded-lg border border-vg-border bg-vg-input p-3 text-xs text-vg-text placeholder-vg-muted/60 focus:border-vg-cyan focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleRecordDecision}
              className="w-full rounded-lg border border-vg-cyan/55 bg-vg-card px-4 py-2.5 text-xs font-semibold text-vg-cyan transition-colors hover:border-vg-cyan"
            >
              Record Decision to Audit Trail
            </button>
          </section>
        </div>
      </div>

      {/* 5. Decision Audit Trail */}
      <section className="rounded-xl border border-vg-border bg-vg-panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-vg-text">Decision Audit Trail</h2>
              <SimulatedDataBadge label="Local Audit Log" />
            </div>
            <p className="mt-0.5 text-xs text-vg-muted">
              Chronological record of IntentLock policy evaluations, triggered rules, and analyst
              decisions.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetAuditLog}
            className="rounded-lg border border-vg-border bg-vg-input px-3 py-1.5 text-xs text-vg-muted hover:border-vg-border-hover hover:text-vg-text"
          >
            Reset Audit Trail
          </button>
        </div>

        <div className="mt-4 overflow-x-auto rounded-lg border border-vg-border bg-vg-input">
          <table className="min-w-full divide-y divide-vg-border text-left text-xs">
            <thead className="bg-vg-main text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
              <tr>
                <th scope="col" className="px-4 py-3">
                  Audit ID / Time
                </th>
                <th scope="col" className="px-4 py-3">
                  Request &amp; Caller
                </th>
                <th scope="col" className="px-4 py-3">
                  Triggered Rules
                </th>
                <th scope="col" className="px-4 py-3">
                  Final Analyst Decision
                </th>
                <th scope="col" className="px-4 py-3">
                  Notes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vg-border/80">
              {auditLog.map((entry) => (
                <tr key={entry.id} className="hover:bg-vg-panel">
                  <td className="whitespace-nowrap px-4 py-3 align-top">
                    <p className="font-mono font-semibold text-vg-cyan">{entry.id}</p>
                    <p className="mt-0.5 text-[11px] text-vg-muted">{entry.timestamp}</p>
                  </td>
                  <td className="px-4 py-3 align-top">
                    <p className="font-medium text-vg-text">
                      {entry.requestCode} · {entry.intentCategory}
                    </p>
                    <p className="mt-0.5 text-[11px] text-vg-muted">
                      {entry.callerAlias} ·{' '}
                      {entry.transactionValueInr > 0
                        ? formatInr(entry.transactionValueInr)
                        : 'Non-Monetary'}{' '}
                      · Sim Risk {entry.neuroCallRiskScore}
                    </p>
                  </td>
                  <td className="px-4 py-3 align-top">
                    <div className="flex flex-wrap gap-1">
                      {entry.triggeredRuleIds.map((ruleId) => (
                        <span
                          key={ruleId}
                          className="rounded border border-vg-border bg-vg-card px-1.5 py-0.5 font-mono text-[10px] text-vg-cyan"
                        >
                          {ruleId}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 align-top">
                    <div className="flex flex-col items-start gap-1">
                      <IntentDecisionBadge decision={entry.analystFinalDecision} />
                      {entry.isOverride ? (
                        <span className="text-[10px] font-medium text-amber-300">
                          Manual Override (Engine: {entry.engineDecision})
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="max-w-xs px-4 py-3 align-top text-vg-muted">
                    {entry.analystNotes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
