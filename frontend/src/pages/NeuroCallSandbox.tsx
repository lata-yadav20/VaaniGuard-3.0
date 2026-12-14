import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangleIcon,
  NeuroCallPayloadViewer,
  NeuroCallRiskGauge,
  NumberSliderField,
  RiskBadge,
  SimulatedDataBadge,
} from '../components';
import type {
  AnalystDisposition,
  CallOriginType,
  NeuroCallSignalInput,
  RequestedBankingAction,
  SandboxInvestigationEntry,
} from '../types';
import {
  buildSimulatedApiExchange,
  CALL_ORIGIN_OPTIONS,
  evaluateSimulatedNeuroCall,
  NEUROCALL_SCENARIO_PRESETS,
  REQUESTED_ACTION_OPTIONS,
} from '../utils/neurocallSim';

const INVESTIGATION_STORAGE_KEY = 'vaaniguard_neurocall_investigations_v1';

const DISPOSITION_OPTIONS: AnalystDisposition[] = [
  'Route to TrustBridge Challenge',
  'Hold & Escalate to Fraud Ops',
  'Approve After Independent Check',
  'Monitor — Low Risk Baseline',
];

function loadInvestigations(): SandboxInvestigationEntry[] {
  try {
    const raw = window.localStorage.getItem(INVESTIGATION_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SandboxInvestigationEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function NeuroCallSandbox() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    NEUROCALL_SCENARIO_PRESETS[0].id
  );
  const [signalInput, setSignalInput] = useState<NeuroCallSignalInput>(
    NEUROCALL_SCENARIO_PRESETS[0].input
  );
  const [simulationRunCounter, setSimulationRunCounter] = useState(1);

  // Analyst investigation workflow state
  const [checkedSteps, setCheckedSteps] = useState({
    signalsReviewed: true,
    independentVerifyRequired: false,
    humanAuthorityConfirmed: false,
  });
  const [disposition, setDisposition] = useState<AnalystDisposition>(
    'Hold & Escalate to Fraud Ops'
  );
  const [analystNotes, setAnalystNotes] = useState('');
  const [investigations, setInvestigations] = useState<SandboxInvestigationEntry[]>(() =>
    loadInvestigations()
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(INVESTIGATION_STORAGE_KEY, JSON.stringify(investigations));
    } catch {
      // Ignore storage quota or restricted-mode errors.
    }
  }, [investigations]);

  const activePreset =
    NEUROCALL_SCENARIO_PRESETS.find((p) => p.id === selectedPresetId) ??
    NEUROCALL_SCENARIO_PRESETS[0];

  const evaluation = useMemo(() => evaluateSimulatedNeuroCall(signalInput), [signalInput]);

  const simulatedExchange = useMemo(() => {
    void simulationRunCounter;
    return buildSimulatedApiExchange(
      signalInput,
      evaluation,
      selectedPresetId === 'custom' ? 'Custom Sandbox Signal Mix' : activePreset.label
    );
  }, [signalInput, evaluation, selectedPresetId, activePreset.label, simulationRunCounter]);

  const updateSignalField = <K extends keyof NeuroCallSignalInput>(
    key: K,
    value: NeuroCallSignalInput[K]
  ) => {
    setSelectedPresetId('custom');
    setSignalInput((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (presetId: string) => {
    const found = NEUROCALL_SCENARIO_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setSelectedPresetId(found.id);
    setSignalInput(found.input);
    setSimulationRunCounter((c) => c + 1);
  };

  const allChecklistDone =
    checkedSteps.signalsReviewed &&
    checkedSteps.independentVerifyRequired &&
    checkedSteps.humanAuthorityConfirmed;

  const handleLogInvestigation = () => {
    if (!allChecklistDone) return;
    const entry: SandboxInvestigationEntry = {
      id: `INV-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }),
      presetLabel:
        selectedPresetId === 'custom' ? 'Custom Signal Mix' : activePreset.label,
      callerAlias: signalInput.callerAlias,
      requestedAction: signalInput.requestedAction,
      overallScore: evaluation.overallScore,
      riskTier: evaluation.riskTier,
      disposition,
      analystNotes:
        analystNotes.trim() ||
        'Analyst logged simulated triage decision with independent verification policy.',
    };
    setInvestigations((prev) => [entry, ...prev].slice(0, 15));
    setAnalystNotes('');
    setCheckedSteps({
      signalsReviewed: false,
      independentVerifyRequired: false,
      humanAuthorityConfirmed: false,
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-vg-text">
              NeuroCall Integration Sandbox
            </h1>
            <SimulatedDataBadge label="Simulated Signals Only" />
          </div>
          <p className="mt-1 text-sm text-vg-muted">
            Interactive local sandbox to test fictional voice-fraud detection signals, inspect JSON
            payloads, and practice analyst triage workflows.
          </p>
        </div>

        <button
          type="button"
          onClick={() => applyPreset(NEUROCALL_SCENARIO_PRESETS[0].id)}
          className="self-start rounded-lg border border-vg-border bg-vg-panel px-3.5 py-2 text-xs font-semibold text-vg-text transition-colors hover:border-vg-cyan/50 hover:text-vg-cyan lg:self-auto"
        >
          Reset to Default Scenario
        </button>
      </div>

      {/* Explicit Simulation Disclaimer Banner */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-400/30 bg-vg-panel px-4 py-3.5">
        <AlertTriangleIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
        <div className="text-xs leading-relaxed text-vg-muted">
          <p className="font-semibold text-amber-300">
            Strictly Simulated Sandbox — No Live Telephony, No Voice Cloning, No External API Calls
          </p>
          <p className="mt-0.5">
            All detection signals, call metadata, and API request/response payloads on this page are
            generated locally from fictional parameters. Automated scores never prove identity;
            human analysts make final verification decisions.
          </p>
        </div>
      </div>

      {/* 1. Interactive Simulated Scenario Presets */}
      <section className="rounded-xl border border-vg-border bg-vg-panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-vg-text">
              Simulated Detection Scenarios (Fictional)
            </h2>
            <p className="mt-0.5 text-xs text-vg-muted">
              Select a fictional call scenario to load baseline telemetry, or customize every
              signal below.
            </p>
          </div>
          <SimulatedDataBadge label="5 Fictional Presets" />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {NEUROCALL_SCENARIO_PRESETS.map((preset) => {
            const active = selectedPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  active
                    ? 'border-vg-cyan/60 bg-vg-card text-vg-text'
                    : 'border-vg-border bg-vg-input text-vg-muted hover:border-vg-border-hover hover:text-vg-text'
                }`}
              >
                <p
                  className={`text-xs font-semibold ${
                    active ? 'text-vg-cyan' : 'text-vg-text'
                  }`}
                >
                  {preset.label}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-vg-muted">
                  {preset.summary}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2 & 3. Adjustable Simulated Signals + Risk Score Visualization */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Left: Adjustable Signals & Context */}
        <section
          aria-label="Adjustable simulated detection signals"
          className="space-y-4 rounded-xl border border-vg-border bg-vg-panel p-5 xl:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-vg-border pb-3">
            <div>
              <h2 className="text-base font-semibold text-vg-text">
                Adjustable Simulated Signals
              </h2>
              <p className="text-xs text-vg-muted">
                Tune simulated indicators to observe score &amp; triage shifts.
              </p>
            </div>
            <span className="rounded-md border border-vg-border bg-vg-input px-2 py-0.5 text-[11px] font-medium text-vg-cyan">
              {selectedPresetId === 'custom' ? 'Custom Mix' : 'Preset Loaded'}
            </span>
          </div>

          {/* Fictional Call Context Selectors */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="nc-origin-select"
                className="block text-[11px] font-semibold text-vg-muted uppercase"
              >
                Simulated Call Origin
              </label>
              <select
                id="nc-origin-select"
                value={signalInput.originType}
                onChange={(e) =>
                  updateSignalField('originType', e.target.value as CallOriginType)
                }
                className="mt-1.5 w-full rounded-lg border border-vg-border bg-vg-input px-3 py-2 text-xs text-vg-text focus:border-vg-cyan focus:outline-none"
              >
                {CALL_ORIGIN_OPTIONS.map((origin) => (
                  <option key={origin} value={origin}>
                    {origin}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="nc-action-select"
                className="block text-[11px] font-semibold text-vg-muted uppercase"
              >
                Requested Banking Action
              </label>
              <select
                id="nc-action-select"
                value={signalInput.requestedAction}
                onChange={(e) =>
                  updateSignalField('requestedAction', e.target.value as RequestedBankingAction)
                }
                className="mt-1.5 w-full rounded-lg border border-vg-border bg-vg-input px-3 py-2 text-xs text-vg-text focus:border-vg-cyan focus:outline-none"
              >
                {REQUESTED_ACTION_OPTIONS.map((action) => (
                  <option key={action} value={action}>
                    {action}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-3">
            <NumberSliderField
              id="syntheticVoiceLikelihood"
              label="Synthetic Voice Likelihood (Simulated)"
              description="Simulated spectral/prosody synthesis artifact indicator."
              value={signalInput.syntheticVoiceLikelihood}
              min={0}
              max={100}
              step={1}
              unitLabel="%"
              formattedHelper="Weight: 30%"
              onChange={(val) => updateSignalField('syntheticVoiceLikelihood', val)}
            />

            <NumberSliderField
              id="callerIdSpoofConfidence"
              label="Caller-ID / SIP Spoofing Confidence (Simulated)"
              description="Simulated CLI attestation and header mismatch indicator."
              value={signalInput.callerIdSpoofConfidence}
              min={0}
              max={100}
              step={1}
              unitLabel="%"
              formattedHelper="Weight: 24%"
              onChange={(val) => updateSignalField('callerIdSpoofConfidence', val)}
            />

            <NumberSliderField
              id="acousticStressLevel"
              label="Acoustic Stress & Urgency (Simulated)"
              description="Simulated urgency and high-pressure speech cadence indicator."
              value={signalInput.acousticStressLevel}
              min={0}
              max={100}
              step={1}
              unitLabel="%"
              formattedHelper="Weight: 16%"
              onChange={(val) => updateSignalField('acousticStressLevel', val)}
            />

            <NumberSliderField
              id="backgroundCoachingScore"
              label="Background Coaching Cues (Simulated)"
              description="Simulated secondary-voice or coached prompt indicator."
              value={signalInput.backgroundCoachingScore}
              min={0}
              max={100}
              step={1}
              unitLabel="%"
              formattedHelper="Weight: 15%"
              onChange={(val) => updateSignalField('backgroundCoachingScore', val)}
            />

            <NumberSliderField
              id="channelAnomalyScore"
              label="Channel & Carrier Drift (Simulated)"
              description="Simulated VoIP relay hops or recent carrier change indicator."
              value={signalInput.channelAnomalyScore}
              min={0}
              max={100}
              step={1}
              unitLabel="%"
              formattedHelper="Weight: 15%"
              onChange={(val) => updateSignalField('channelAnomalyScore', val)}
            />
          </div>
        </section>

        {/* Right: Risk Gauge + Signal-by-Signal Explanations */}
        <div className="space-y-6 xl:col-span-7">
          <NeuroCallRiskGauge evaluation={evaluation} />

          {/* 5. Signal-by-Signal Explanations */}
          <section className="rounded-xl border border-vg-border bg-vg-panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-vg-border pb-3">
              <div>
                <h2 className="text-base font-semibold text-vg-text">
                  Signal-by-Signal Explanations
                </h2>
                <p className="text-xs text-vg-muted">
                  Interpret what each simulated detector models and the recommended analyst action.
                </p>
              </div>
              <SimulatedDataBadge label="Explainability" />
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {evaluation.signalBreakdown.map((sig) => (
                <article
                  key={sig.key}
                  className="rounded-xl border border-vg-border bg-vg-card p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-vg-text">{sig.label}</p>
                    <RiskBadge tier={sig.severity} score={sig.rawValue} />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-vg-muted">{sig.explanation}</p>
                  <p className="mt-2 border-t border-vg-border pt-2 text-[11px] text-vg-cyan">
                    Analyst Check: {sig.analystGuidance}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* 4 & 6. JSON Payload Inspector & Simulated API Request/Response Viewer */}
      <NeuroCallPayloadViewer
        exchange={simulatedExchange}
        onSimulateRun={() => setSimulationRunCounter((c) => c + 1)}
      />

      {/* 7. Analyst Investigation Workflow */}
      <section className="rounded-xl border border-vg-border bg-vg-panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-vg-border pb-3">
          <div>
            <h2 className="text-base font-semibold text-vg-text">
              Analyst Investigation Workflow
            </h2>
            <p className="text-xs text-vg-muted">
              Complete mandatory human review steps and log a simulated triage disposition.
            </p>
          </div>
          <SimulatedDataBadge label="Human-in-the-Loop" />
        </div>

        <div className="mt-4 grid gap-6 lg:grid-cols-12">
          {/* Workflow Checklist & Disposition Form */}
          <div className="space-y-4 rounded-xl border border-vg-border bg-vg-card p-4 lg:col-span-5">
            <p className="text-xs font-semibold text-vg-text">
              1. Mandatory Analyst Triage Checklist
            </p>

            <div className="space-y-2.5 text-xs">
              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-vg-border bg-vg-input p-3">
                <input
                  type="checkbox"
                  checked={checkedSteps.signalsReviewed}
                  onChange={(e) =>
                    setCheckedSteps((s) => ({ ...s, signalsReviewed: e.target.checked }))
                  }
                  className="mt-0.5 accent-cyan-400"
                />
                <span className="text-vg-text">
                  Reviewed all 5 simulated detection signal drivers and fictional call origin.
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-vg-border bg-vg-input p-3">
                <input
                  type="checkbox"
                  checked={checkedSteps.independentVerifyRequired}
                  onChange={(e) =>
                    setCheckedSteps((s) => ({
                      ...s,
                      independentVerifyRequired: e.target.checked,
                    }))
                  }
                  className="mt-0.5 accent-cyan-400"
                />
                <span className="text-vg-text">
                  Confirmed sensitive actions require bank-approved independent verification (never
                  voice or Low score alone).
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-vg-border bg-vg-input p-3">
                <input
                  type="checkbox"
                  checked={checkedSteps.humanAuthorityConfirmed}
                  onChange={(e) =>
                    setCheckedSteps((s) => ({
                      ...s,
                      humanAuthorityConfirmed: e.target.checked,
                    }))
                  }
                  className="mt-0.5 accent-cyan-400"
                />
                <span className="text-vg-text">
                  Confirmed human analyst holds final disposition authority for this simulated case.
                </span>
              </label>
            </div>

            <div>
              <label
                htmlFor="analyst-disposition"
                className="block text-xs font-semibold text-vg-text"
              >
                2. Select Analyst Disposition
              </label>
              <select
                id="analyst-disposition"
                value={disposition}
                onChange={(e) => setDisposition(e.target.value as AnalystDisposition)}
                className="mt-1.5 w-full rounded-lg border border-vg-border bg-vg-input px-3 py-2 text-xs text-vg-text focus:border-vg-cyan focus:outline-none"
              >
                {DISPOSITION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="analyst-notes"
                className="block text-xs font-semibold text-vg-text"
              >
                3. Investigation Notes (Optional)
              </label>
              <textarea
                id="analyst-notes"
                rows={3}
                value={analystNotes}
                onChange={(e) => setAnalystNotes(e.target.value)}
                placeholder="Document fictional observations, signal triggers, or callback verification steps..."
                className="mt-1.5 w-full rounded-lg border border-vg-border bg-vg-input p-3 text-xs text-vg-text placeholder-vg-muted/60 focus:border-vg-cyan focus:outline-none"
              />
            </div>

            <button
              type="button"
              disabled={!allChecklistDone}
              onClick={handleLogInvestigation}
              className={`w-full rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors ${
                allChecklistDone
                  ? 'border-vg-cyan/60 bg-vg-input text-vg-cyan hover:border-vg-cyan'
                  : 'cursor-not-allowed border-vg-border bg-vg-input text-vg-muted/50'
              }`}
            >
              {allChecklistDone
                ? 'Log Simulated Investigation'
                : 'Complete All 3 Checklist Steps to Log'}
            </button>
          </div>

          {/* Local Investigation Log */}
          <div className="rounded-xl border border-vg-border bg-vg-card p-4 lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-semibold tracking-wider text-vg-text uppercase">
                  Sandbox Investigation Log (Local)
                </h3>
                <p className="mt-0.5 text-[11px] text-vg-muted">
                  Simulated analyst dispositions recorded locally in browser storage.
                </p>
              </div>
              {investigations.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setInvestigations([])}
                  className="rounded border border-vg-border bg-vg-input px-2.5 py-1 text-[11px] text-vg-muted hover:text-vg-text"
                >
                  Clear Log
                </button>
              ) : null}
            </div>

            {investigations.length === 0 ? (
              <div className="mt-4 rounded-lg border border-vg-border bg-vg-input p-6 text-center text-xs text-vg-muted">
                No simulated investigations logged yet. Complete the checklist on the left to
                record a triage disposition.
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                {investigations.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-lg border border-vg-border bg-vg-input p-3.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold text-vg-cyan">
                          {item.id}
                        </span>
                        <span className="text-vg-text font-medium">{item.presetLabel}</span>
                        <span className="text-[11px] text-vg-muted">· {item.timestamp}</span>
                      </div>
                      <RiskBadge tier={item.riskTier} score={item.overallScore} />
                    </div>
                    <p className="mt-1.5 text-[11px] text-vg-muted">
                      Action: <span className="text-vg-text">{item.requestedAction}</span> ·
                      Disposition: <span className="text-vg-cyan">{item.disposition}</span>
                    </p>
                    <p className="mt-1 text-xs text-vg-text/90">{item.analystNotes}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
