import { useEffect, useMemo, useState } from 'react';
import {
  DifficultyBadge,
  RiskBadge,
  ScenarioPlayer,
  ShieldIcon,
  SimulatedDataBadge,
} from '../components';
import { AGENTSHIELD_SCENARIOS } from '../data/agentShieldScenarios';
import type {
  TrainingAttempt,
  TrainingDifficulty,
  TrainingOption,
  TrainingScenario,
} from '../types';

const STORAGE_KEY = 'vaaniguard_agentshield_attempts_v1';

const DIFFICULTIES: Array<'All' | TrainingDifficulty> = [
  'All',
  'Foundation',
  'Intermediate',
  'Advanced',
];

function loadSavedAttempts(): TrainingAttempt[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as TrainingAttempt[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function AgentShieldSimulator() {
  const [attempts, setAttempts] = useState<TrainingAttempt[]>(() => loadSavedAttempts());
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | TrainingDifficulty>('All');
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(attempts));
    } catch {
      // Ignore storage quota or private-mode restrictions.
    }
  }, [attempts]);

  const totalScenarios = AGENTSHIELD_SCENARIOS.length;

  // Map latest outcome per scenario so dashboard progress reflects completed scenarios accurately
  const latestByScenario = useMemo(() => {
    const map = new Map<string, TrainingAttempt>();
    for (const attempt of attempts) {
      if (!map.has(attempt.scenarioId)) {
        map.set(attempt.scenarioId, attempt);
      }
    }
    return map;
  }, [attempts]);

  const completedCount = latestByScenario.size;
  const progressPct = totalScenarios > 0 ? Math.round((completedCount / totalScenarios) * 100) : 0;

  const correctDecisionsCount = useMemo(
    () => attempts.filter((a) => a.isSafe).length,
    [attempts]
  );

  const trainingScorePct = useMemo(() => {
    if (attempts.length === 0) return 0;
    const totalPoints = attempts.reduce((sum, item) => sum + item.pointsEarned, 0);
    return Math.round(totalPoints / attempts.length);
  }, [attempts]);

  const filteredScenarios = useMemo(() => {
    if (difficultyFilter === 'All') return AGENTSHIELD_SCENARIOS;
    return AGENTSHIELD_SCENARIOS.filter((s) => s.difficulty === difficultyFilter);
  }, [difficultyFilter]);

  const activeScenario = useMemo(
    () => AGENTSHIELD_SCENARIOS.find((s) => s.id === activeScenarioId) ?? null,
    [activeScenarioId]
  );

  const activeScenarioIndex = useMemo(
    () => AGENTSHIELD_SCENARIOS.findIndex((s) => s.id === activeScenarioId),
    [activeScenarioId]
  );

  const handleSubmitDecision = (scenario: TrainingScenario, option: TrainingOption) => {
    const nowLabel = new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const newAttempt: TrainingAttempt = {
      id: `ATT-${Date.now()}`,
      scenarioId: scenario.id,
      scenarioCode: scenario.code,
      scenarioTitle: scenario.title,
      difficulty: scenario.difficulty,
      riskLevel: scenario.simulatedSignal.riskLevel,
      selectedOptionId: option.id,
      selectedOptionLabel: option.label,
      isSafe: option.isSafe,
      pointsEarned: option.points,
      attemptedAt: nowLabel,
    };
    setAttempts((prev) => [newAttempt, ...prev].slice(0, 25));
  };

  const handleNextScenario = () => {
    if (activeScenarioIndex < 0) {
      setActiveScenarioId(AGENTSHIELD_SCENARIOS[0]?.id ?? null);
      return;
    }
    const nextIndex = (activeScenarioIndex + 1) % AGENTSHIELD_SCENARIOS.length;
    setActiveScenarioId(AGENTSHIELD_SCENARIOS[nextIndex].id);
  };

  const handleResetProgress = () => {
    setAttempts([]);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-vg-text">
              AgentShield Training Simulator
            </h1>
            <SimulatedDataBadge label="Fictional Scripted Scenarios" />
          </div>
          <p className="mt-1 text-sm text-vg-muted">
            Interactive voice-fraud decision simulator teaching bank employees safe independent
            verification practices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeScenario ? (
            <button
              type="button"
              onClick={() => setActiveScenarioId(null)}
              className="rounded-lg border border-vg-border bg-vg-panel px-3.5 py-2 text-xs font-medium text-vg-text transition-colors hover:border-vg-border-hover"
            >
              Training Dashboard &amp; Library
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setActiveScenarioId(AGENTSHIELD_SCENARIOS[0].id)}
              className="rounded-lg border border-vg-cyan/50 bg-vg-card px-3.5 py-2 text-xs font-semibold text-vg-cyan transition-colors hover:border-vg-cyan"
            >
              {completedCount > 0 ? 'Continue Training' : 'Start First Scenario'}
            </button>
          )}
          <button
            type="button"
            onClick={handleResetProgress}
            disabled={attempts.length === 0}
            className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
              attempts.length > 0
                ? 'border-vg-border bg-vg-input text-vg-muted hover:border-vg-border-hover hover:text-vg-text'
                : 'cursor-not-allowed border-vg-border bg-vg-input text-vg-muted/45'
            }`}
          >
            Reset Progress
          </button>
        </div>
      </div>

      {/* Mandatory Training Rules Banner */}
      <section
        aria-label="AgentShield training principles"
        className="rounded-xl border border-vg-border bg-vg-panel p-4"
      >
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-vg-border bg-vg-card text-vg-cyan">
            <ShieldIcon className="h-4 w-4" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-semibold text-vg-text">
              Core AgentShield Training Rules (Fictional Text Scenarios Only)
            </p>
            <div className="mt-2 grid gap-2 text-[11px] text-vg-muted sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-vg-border bg-vg-input px-3 py-2">
                Never trust a voice alone—regardless of caller tone or familiarity.
              </div>
              <div className="rounded-lg border border-vg-border bg-vg-input px-3 py-2">
                Never treat a Low simulated voice-risk score as proof of identity.
              </div>
              <div className="rounded-lg border border-vg-border bg-vg-input px-3 py-2">
                Always require bank-approved independent verification for sensitive actions.
              </div>
              <div className="rounded-lg border border-vg-border bg-vg-input px-3 py-2">
                Human bank employees—not automated scores—make the final decision.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Training Dashboard Cards & Progress Bar */}
      <section aria-label="Training progress metrics" className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <article className="rounded-xl border border-vg-border border-t-2 border-t-vg-cyan bg-vg-card p-5">
            <p className="text-xs font-semibold tracking-wider text-vg-muted uppercase">
              Total Training Scenarios
            </p>
            <p className="mt-2 font-mono text-3xl font-semibold text-vg-text tabular-nums">
              {totalScenarios}
            </p>
            <p className="mt-2 text-xs text-vg-muted">
              Foundation, Intermediate &amp; Advanced scripts
            </p>
          </article>

          <article className="rounded-xl border border-vg-border border-t-2 border-t-vg-blue bg-vg-card p-5">
            <p className="text-xs font-semibold tracking-wider text-vg-muted uppercase">
              Completed Scenarios
            </p>
            <p className="mt-2 font-mono text-3xl font-semibold text-vg-cyan tabular-nums">
              {completedCount} / {totalScenarios}
            </p>
            <p className="mt-2 text-xs text-vg-muted">{progressPct}% of library completed</p>
          </article>

          <article className="rounded-xl border border-vg-border border-t-2 border-t-emerald-400/90 bg-vg-card p-5">
            <p className="text-xs font-semibold tracking-wider text-vg-muted uppercase">
              Training Score
            </p>
            <p className="mt-2 font-mono text-3xl font-semibold text-emerald-300 tabular-nums">
              {attempts.length > 0 ? `${trainingScorePct}%` : '—'}
            </p>
            <p className="mt-2 text-xs text-vg-muted">
              {attempts.length > 0
                ? `Average across ${attempts.length} attempt${attempts.length === 1 ? '' : 's'}`
                : 'Complete a scenario to earn a score'}
            </p>
          </article>

          <article className="rounded-xl border border-vg-border border-t-2 border-t-amber-400/90 bg-vg-card p-5">
            <p className="text-xs font-semibold tracking-wider text-vg-muted uppercase">
              Correct Decisions
            </p>
            <p className="mt-2 font-mono text-3xl font-semibold text-vg-text tabular-nums">
              {correctDecisionsCount}
              <span className="text-base font-normal text-vg-muted"> / {attempts.length}</span>
            </p>
            <p className="mt-2 text-xs text-vg-muted">Safe policy decisions logged</p>
          </article>
        </div>

        {/* Visual Progress Bar */}
        <div className="rounded-xl border border-vg-border bg-vg-panel px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-vg-text">Overall Curriculum Progress</span>
            <span className="font-mono text-vg-cyan tabular-nums">
              {completedCount} of {totalScenarios} scenarios ({progressPct}%)
            </span>
          </div>
          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-vg-input">
            <div
              className="h-full rounded-full bg-gradient-to-r from-vg-blue to-vg-cyan transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Active Scenario Experience OR Scenario Library + Recent Activity */}
      {activeScenario ? (
        <ScenarioPlayer
          key={activeScenario.id}
          scenario={activeScenario}
          scenarioIndex={activeScenarioIndex}
          totalScenarios={totalScenarios}
          hasPreviousAttempt={latestByScenario.has(activeScenario.id)}
          onSubmitDecision={handleSubmitDecision}
          onNextScenario={handleNextScenario}
          onBackToLibrary={() => setActiveScenarioId(null)}
        />
      ) : (
        <div className="space-y-6">
          {/* Scenario Library */}
          <section className="rounded-xl border border-vg-border bg-vg-panel p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-vg-text">
                  Fictional Scenario Library ({filteredScenarios.length})
                </h2>
                <p className="mt-0.5 text-xs text-vg-muted">
                  Select a scenario to practice safe verification under simulated call pressure.
                </p>
              </div>

              <div
                className="flex flex-wrap gap-1.5"
                role="group"
                aria-label="Filter scenarios by difficulty"
              >
                {DIFFICULTIES.map((level) => {
                  const active = difficultyFilter === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setDifficultyFilter(level)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-vg-cyan/50 bg-vg-card text-vg-cyan'
                          : 'border-vg-border bg-vg-input text-vg-muted hover:border-vg-border-hover hover:text-vg-text'
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {filteredScenarios.map((scenario) => {
                const latestAttempt = latestByScenario.get(scenario.id);
                return (
                  <article
                    key={scenario.id}
                    className="flex flex-col justify-between rounded-xl border border-vg-border bg-vg-card p-5 transition-colors hover:border-vg-border-hover"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-vg-cyan">
                            {scenario.code}
                          </span>
                          <DifficultyBadge difficulty={scenario.difficulty} />
                        </div>
                        <RiskBadge
                          tier={scenario.simulatedSignal.riskLevel}
                          score={scenario.simulatedSignal.simulatedScore}
                        />
                      </div>

                      <h3 className="mt-3 text-sm font-semibold text-vg-text">
                        {scenario.title}
                      </h3>
                      <p className="mt-1 text-xs text-vg-muted">{scenario.callerProfile}</p>

                      <div className="mt-3 rounded-lg border border-vg-border bg-vg-input px-3 py-2">
                        <p className="text-[11px] text-vg-muted">Requested Action</p>
                        <p className="mt-0.5 text-xs font-medium text-vg-text">
                          {scenario.requestedAction}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-vg-border pt-3.5">
                      <div className="text-[11px]">
                        {latestAttempt ? (
                          <span
                            className={
                              latestAttempt.isSafe ? 'text-emerald-300' : 'text-amber-300'
                            }
                          >
                            {latestAttempt.isSafe
                              ? 'Completed · Safe Decision'
                              : 'Attempted · Review Recommended'}
                          </span>
                        ) : (
                          <span className="text-vg-muted">
                            Not attempted · ~{scenario.estimatedMinutes} min
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveScenarioId(scenario.id)}
                        className="rounded-lg border border-vg-cyan/45 bg-vg-input px-3.5 py-1.5 text-xs font-semibold text-vg-cyan transition-colors hover:border-vg-cyan"
                      >
                        {latestAttempt ? 'Replay Scenario' : 'Start Scenario'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Recent Training Activity */}
          <section className="rounded-xl border border-vg-border bg-vg-panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-vg-text">
                  Recent Training Activity
                </h2>
                <p className="mt-0.5 text-xs text-vg-muted">
                  Decisions recorded locally during your AgentShield training sessions.
                </p>
              </div>
              <SimulatedDataBadge label="Local Training Log" />
            </div>

            {attempts.length === 0 ? (
              <div className="mt-4 rounded-lg border border-vg-border bg-vg-input p-6 text-center text-xs text-vg-muted">
                No training attempts recorded yet. Choose any scenario above to begin.
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto rounded-lg border border-vg-border bg-vg-input">
                <table className="min-w-full divide-y divide-vg-border text-left text-xs">
                  <thead className="bg-vg-main text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
                    <tr>
                      <th scope="col" className="px-4 py-3">
                        Scenario
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Difficulty / Risk
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Selected Response
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Outcome
                      </th>
                      <th scope="col" className="px-4 py-3 text-right">
                        Score
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-vg-border/80">
                    {attempts.slice(0, 8).map((attempt) => (
                      <tr key={attempt.id} className="hover:bg-vg-panel">
                        <td className="px-4 py-3 align-top">
                          <p className="font-mono text-[11px] text-vg-cyan">
                            {attempt.scenarioCode} · {attempt.attemptedAt}
                          </p>
                          <p className="mt-0.5 font-medium text-vg-text">
                            {attempt.scenarioTitle}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 align-top">
                          <div className="flex flex-wrap gap-1.5">
                            <DifficultyBadge difficulty={attempt.difficulty} />
                            <RiskBadge tier={attempt.riskLevel} />
                          </div>
                        </td>
                        <td className="max-w-xs px-4 py-3 align-top text-vg-muted">
                          {attempt.selectedOptionLabel}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 align-top">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                              attempt.isSafe
                                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                                : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                            }`}
                          >
                            {attempt.isSafe ? 'Safe Decision' : 'Unsafe Decision'}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right align-top font-mono font-semibold text-vg-cyan tabular-nums">
                          +{attempt.pointsEarned}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
