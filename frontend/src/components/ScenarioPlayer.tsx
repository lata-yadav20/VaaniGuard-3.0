import { useState } from 'react';
import type { TrainingOption, TrainingScenario } from '../types';
import { AlertTriangleIcon } from './Icons';
import { DifficultyBadge, RiskBadge, SimulatedDataBadge } from './StatusBadge';

interface ScenarioPlayerProps {
  scenario: TrainingScenario;
  scenarioIndex: number;
  totalScenarios: number;
  hasPreviousAttempt: boolean;
  onSubmitDecision: (scenario: TrainingScenario, option: TrainingOption) => void;
  onNextScenario: () => void;
  onBackToLibrary: () => void;
}

export function ScenarioPlayer({
  scenario,
  scenarioIndex,
  totalScenarios,
  hasPreviousAttempt,
  onSubmitDecision,
  onNextScenario,
  onBackToLibrary,
}: ScenarioPlayerProps) {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [submittedOption, setSubmittedOption] = useState<TrainingOption | null>(null);

  const handleConfirm = () => {
    if (!selectedOptionId) return;
    const chosen = scenario.options.find((opt) => opt.id === selectedOptionId);
    if (!chosen) return;
    setSubmittedOption(chosen);
    onSubmitDecision(scenario, chosen);
  };

  const handleRetry = () => {
    setSelectedOptionId(null);
    setSubmittedOption(null);
  };

  return (
    <div className="space-y-5">
      {/* Top Scenario Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-vg-border bg-vg-panel px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onBackToLibrary}
            className="rounded-lg border border-vg-border bg-vg-input px-3 py-1.5 text-xs font-medium text-vg-muted transition-colors hover:border-vg-border-hover hover:text-vg-text"
          >
            ← All Scenarios
          </button>
          <span className="font-mono text-xs font-semibold text-vg-cyan">{scenario.code}</span>
          <span className="text-xs text-vg-muted">
            Scenario {scenarioIndex + 1} of {totalScenarios}
          </span>
          {hasPreviousAttempt ? (
            <span className="rounded border border-emerald-500/25 bg-vg-input px-2 py-0.5 text-[11px] text-emerald-300">
              Attempted
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DifficultyBadge difficulty={scenario.difficulty} />
          <RiskBadge
            tier={scenario.simulatedSignal.riskLevel}
            score={scenario.simulatedSignal.simulatedScore}
          />
        </div>
      </div>

      {/* Scenario Title, Requested Action & Simulated NeuroCall Signal */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <section className="rounded-xl border border-vg-border bg-vg-panel p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-vg-cyan uppercase">
                  {scenario.category} · Fictional Training Script
                </p>
                <h2 className="mt-1 text-lg font-bold text-vg-text">{scenario.title}</h2>
                <p className="mt-1 text-xs text-vg-muted">{scenario.callerProfile}</p>
              </div>
              <SimulatedDataBadge label="Fictional Script" />
            </div>

            <div className="mt-4 rounded-lg border border-vg-border bg-vg-card p-3.5">
              <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
                Requested Banking Action
              </p>
              <p className="mt-1 text-sm font-semibold text-vg-text">{scenario.requestedAction}</p>
            </div>

            {/* Fictional Dialogue Transcript */}
            <div className="mt-5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold tracking-wider text-vg-muted uppercase">
                  Fictional Caller Dialogue
                </h3>
                <span className="text-[11px] text-vg-muted">Text Simulation Only</span>
              </div>

              <div className="mt-3 space-y-3">
                {scenario.dialogue.map((turn, idx) => {
                  const isCaller = turn.speaker === 'Fictional Caller';
                  return (
                    <div
                      key={`${scenario.id}-turn-${idx}`}
                      className={`rounded-xl border p-3.5 ${
                        isCaller
                          ? 'border-vg-border bg-vg-input'
                          : 'ml-4 border-vg-cyan/25 bg-vg-card sm:ml-8'
                      }`}
                    >
                      <p
                        className={`text-[11px] font-semibold uppercase ${
                          isCaller ? 'text-amber-300' : 'text-vg-cyan'
                        }`}
                      >
                        {turn.speaker}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-vg-text">{turn.line}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        {/* Right: Simulated Signal Telemetry & Decision Panel */}
        <div className="space-y-5 lg:col-span-5">
          {/* Simulated NeuroCall Signal Panel */}
          <section className="rounded-xl border border-vg-border bg-vg-panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-vg-text">Simulated NeuroCall Signal</h3>
              <SimulatedDataBadge label="Simulated Signal" />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-vg-border bg-vg-card p-3">
                <p className="text-[11px] text-vg-muted">Risk Level</p>
                <div className="mt-1.5">
                  <RiskBadge tier={scenario.simulatedSignal.riskLevel} />
                </div>
              </div>
              <div className="rounded-lg border border-vg-border bg-vg-card p-3">
                <p className="text-[11px] text-vg-muted">Simulated Score</p>
                <p className="mt-1 font-mono text-lg font-bold text-vg-cyan tabular-nums">
                  {scenario.simulatedSignal.simulatedScore} / 100
                </p>
              </div>
            </div>

            <div className="mt-3 rounded-lg border border-vg-border bg-vg-card p-3">
              <p className="text-[11px] font-semibold text-vg-text">
                {scenario.simulatedSignal.primaryIndicator}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-vg-muted">
                {scenario.simulatedSignal.telemetrySummary}
              </p>
            </div>

            <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-400/25 bg-vg-input p-3">
              <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <p className="text-[11px] leading-relaxed text-vg-muted">
                Reminder: Never trust a voice alone or treat a Low risk score as proof of identity.
                Human bank employees make the final verification decision.
              </p>
            </div>
          </section>

          {/* Employee Response Choices */}
          <section className="rounded-xl border border-vg-border bg-vg-panel p-5">
            <h3 className="text-sm font-semibold text-vg-text">
              Select Employee Response
            </h3>
            <p className="mt-1 text-xs text-vg-muted">
              Choose the safest banking action based on policy and independent verification rules.
            </p>

            <div className="mt-4 space-y-2.5" role="radiogroup" aria-label="Employee response choices">
              {scenario.options.map((option, idx) => {
                const isSelected = selectedOptionId === option.id;
                const isSubmittedChoice = submittedOption?.id === option.id;
                let borderStyle =
                  'border-vg-border bg-vg-card hover:border-vg-border-hover text-vg-text';

                if (submittedOption) {
                  if (option.isSafe) {
                    borderStyle = 'border-emerald-500/45 bg-vg-card text-vg-text';
                  } else if (isSubmittedChoice) {
                    borderStyle = 'border-rose-500/45 bg-vg-card text-vg-text';
                  } else {
                    borderStyle = 'border-vg-border bg-vg-input text-vg-muted opacity-70';
                  }
                } else if (isSelected) {
                  borderStyle = 'border-vg-cyan bg-vg-card text-vg-text';
                }

                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={submittedOption !== null}
                    onClick={() => setSelectedOptionId(option.id)}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-xs transition-colors ${borderStyle}`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] font-semibold ${
                        isSelected
                          ? 'border-vg-cyan bg-vg-input text-vg-cyan'
                          : 'border-vg-border bg-vg-input text-vg-muted'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="leading-relaxed">{option.label}</span>
                  </button>
                );
              })}
            </div>

            {!submittedOption ? (
              <button
                type="button"
                disabled={!selectedOptionId}
                onClick={handleConfirm}
                className={`mt-4 w-full rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors ${
                  selectedOptionId
                    ? 'border-vg-cyan/60 bg-vg-card text-vg-cyan hover:border-vg-cyan'
                    : 'cursor-not-allowed border-vg-border bg-vg-input text-vg-muted/60'
                }`}
              >
                Submit Employee Decision
              </button>
            ) : (
              <div className="mt-4 space-y-3">
                {/* Score & Safety Evaluation */}
                <div
                  className={`rounded-xl border p-4 ${
                    submittedOption.isSafe
                      ? 'border-emerald-500/35 bg-vg-input'
                      : 'border-rose-500/35 bg-vg-input'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-bold uppercase ${
                        submittedOption.isSafe ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
                      {submittedOption.isSafe
                        ? 'Safe Banking Decision'
                        : 'Unsafe Banking Decision'}
                    </span>
                    <span className="font-mono text-xs font-semibold text-vg-cyan">
                      +{submittedOption.points} pts
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-vg-text">
                    {submittedOption.feedback}
                  </p>
                  <p className="mt-2 border-t border-vg-border pt-2 text-[11px] text-vg-cyan">
                    Policy Principle: {submittedOption.policyPrinciple}
                  </p>
                </div>

                <div className="rounded-lg border border-vg-border bg-vg-card p-3.5">
                  <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
                    Recommended Bank-Approved Practice
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-vg-text/90">
                    {scenario.bestPracticeSummary}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onNextScenario}
                    className="flex-1 rounded-lg border border-vg-cyan/50 bg-vg-card px-4 py-2 text-xs font-semibold text-vg-cyan transition-colors hover:border-vg-cyan"
                  >
                    Next Scenario →
                  </button>
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="rounded-lg border border-vg-border bg-vg-input px-3.5 py-2 text-xs font-medium text-vg-muted transition-colors hover:border-vg-border-hover hover:text-vg-text"
                  >
                    Retry
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
