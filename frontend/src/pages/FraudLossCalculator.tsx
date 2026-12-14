import { useMemo, useState } from 'react';
import {
  AlertTriangleIcon,
  ExposureComparisonChart,
  NumberSliderField,
  SimulatedDataBadge,
} from '../components';
import type { FraudLossInputs } from '../types';
import {
  calculateFraudLoss,
  DEFAULT_FRAUD_LOSS_INPUTS,
  formatIncidentCount,
  formatInr,
  formatInrCompact,
  FRAUD_LOSS_PRESETS,
} from '../utils/fraudLoss';

export function FraudLossCalculator() {
  const [inputs, setInputs] = useState<FraudLossInputs>(DEFAULT_FRAUD_LOSS_INPUTS);
  const [activePresetId, setActivePresetId] = useState<string>(FRAUD_LOSS_PRESETS[0].id);

  const outputs = useMemo(() => calculateFraudLoss(inputs), [inputs]);

  const updateField = <K extends keyof FraudLossInputs>(key: K, value: FraudLossInputs[K]) => {
    setActivePresetId('custom');
    setInputs((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (presetId: string) => {
    const preset = FRAUD_LOSS_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    setInputs(preset.inputs);
  };

  const handleReset = () => {
    setActivePresetId(FRAUD_LOSS_PRESETS[0].id);
    setInputs(DEFAULT_FRAUD_LOSS_INPUTS);
  };

  const formulaRows = [
    {
      title: '1. Estimated Suspicious Incidents',
      formula: 'Annual Inbound Calls × (Suspicious Incident Rate ÷ 100)',
      calculation: `${inputs.annualInboundCalls.toLocaleString('en-IN')} × ${inputs.suspiciousIncidentRatePct}% = ${formatIncidentCount(outputs.estimatedSuspiciousIncidents)} incidents`,
      explanation:
        'Approximates the annual count of inbound calls expected to escalate into confirmed or successful fraud attempts under your assumed rate.',
    },
    {
      title: '2. Estimated Annual Fraud Exposure',
      formula: 'Estimated Suspicious Incidents × Average Loss per Incident',
      calculation: `${formatIncidentCount(outputs.estimatedSuspiciousIncidents)} × ${formatInr(inputs.avgLossPerIncidentInr)} = ${formatInr(outputs.estimatedAnnualFraudExposureInr)}`,
      explanation:
        'Represents total modeled annual loss across all channels before isolating voice-specific fraud or applying any mitigation.',
    },
    {
      title: '3. Addressable Voice-Fraud Exposure',
      formula: 'Annual Fraud Exposure × (Voice-Fraud Share ÷ 100)',
      calculation: `${formatInr(outputs.estimatedAnnualFraudExposureInr)} × ${inputs.voiceFraudSharePct}% = ${formatInr(outputs.addressableVoiceExposureInr)}`,
      explanation:
        'Isolates the portion of total fraud exposure attributable to voice-channel deception (impersonation, spoofing, synthetic speech, or phone coercion).',
    },
    {
      title: '4. Illustrative Potential Prevented Loss',
      formula: 'Addressable Voice Exposure × (Intervention Effectiveness ÷ 100)',
      calculation: `${formatInr(outputs.addressableVoiceExposureInr)} × ${inputs.interventionEffectivenessPct}% = ${formatInr(outputs.illustrativePreventedLossInr)}`,
      explanation:
        'Illustrative annual loss reduction if VaaniGuard detection and IntentLock / TrustBridge interventions prevent the assumed share of voice-fraud value.',
    },
    {
      title: '5. Estimated Net Benefit',
      formula: 'Illustrative Prevented Loss − Annual Solution Cost',
      calculation: `${formatInr(outputs.illustrativePreventedLossInr)} − ${formatInr(inputs.annualSolutionCostInr)} = ${formatInr(outputs.estimatedNetBenefitInr)}`,
      explanation:
        'Modeled financial difference after subtracting assumed annual deployment, licensing, and operations cost.',
    },
    {
      title: '6. Estimated ROI Percentage',
      formula: '(Estimated Net Benefit ÷ Annual Solution Cost) × 100',
      calculation:
        outputs.estimatedRoiPct !== null
          ? `(${formatInr(outputs.estimatedNetBenefitInr)} ÷ ${formatInr(inputs.annualSolutionCostInr)}) × 100 = ${outputs.estimatedRoiPct.toFixed(1)}%`
          : 'N/A when Annual Solution Cost is ₹0',
      explanation:
        'Illustrative percentage return relative to the assumed annual investment; highly sensitive to effectiveness and incident rate assumptions.',
    },
    {
      title: '7. Estimated Payback Period',
      formula: '(Annual Solution Cost ÷ Illustrative Prevented Loss) × 12 months',
      calculation:
        outputs.paybackMonths !== null
          ? `(${formatInr(inputs.annualSolutionCostInr)} ÷ ${formatInr(outputs.illustrativePreventedLossInr)}) × 12 = ${outputs.paybackMonths.toFixed(1)} months`
          : 'Not reached under current assumptions',
      explanation:
        'Approximate months needed for illustrative prevented losses to equal the annual solution cost, assuming uniform monthly incident distribution.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-vg-text">
              FraudLoss Executive Calculator
            </h1>
            <SimulatedDataBadge label="Illustrative Model" />
          </div>
          <p className="mt-1 text-sm text-vg-muted">
            Interactive executive modeling tool to estimate potential voice-fraud exposure and
            illustrative mitigation impact in INR.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {FRAUD_LOSS_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                title={preset.description}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-vg-cyan/50 bg-vg-card text-vg-cyan'
                    : 'border-vg-border bg-vg-input text-vg-muted hover:border-vg-border-hover hover:text-vg-text'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-vg-border bg-vg-panel px-3 py-1.5 text-xs font-semibold text-vg-text transition-colors hover:border-vg-cyan/50 hover:text-vg-cyan"
          >
            Reset Assumptions
          </button>
        </div>
      </div>

      {/* Explicit Illustrative Disclaimer */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-400/25 bg-vg-panel px-4 py-3.5">
        <AlertTriangleIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
        <p className="text-xs leading-relaxed text-vg-muted">
          <span className="font-semibold text-amber-300">
            Illustrative Planning Estimate Only:
          </span>{' '}
          Pre-loaded inputs represent fictional example assumptions for demonstration—not industry
          benchmarks, actual bank performance, or guaranteed savings. Adjust every slider or numeric
          field to model your bank&apos;s own assumptions.
        </p>
      </div>

      {/* Main 2-column workspace: Inputs + Live Calculation Results */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Left: Input Controls */}
        <section
          aria-label="Calculator assumptions"
          className="space-y-4 rounded-xl border border-vg-border bg-vg-panel p-5 xl:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-vg-border pb-3">
            <div>
              <h2 className="text-base font-semibold text-vg-text">Assumed Bank Inputs</h2>
              <p className="text-xs text-vg-muted">
                Edit any assumption; all calculations update instantaneously.
              </p>
            </div>
            <span className="rounded-md border border-vg-border bg-vg-input px-2 py-0.5 text-[11px] font-medium text-vg-cyan">
              {activePresetId === 'custom' ? 'Custom Inputs' : 'Example Preset'}
            </span>
          </div>

          <div className="space-y-3.5">
            <NumberSliderField
              id="annualInboundCalls"
              label="Annual Inbound Banking Calls"
              description="Total voice calls handled annually across contact centres and desks."
              value={inputs.annualInboundCalls}
              min={100_000}
              max={25_000_000}
              step={50_000}
              unitLabel="calls"
              formattedHelper={`${inputs.annualInboundCalls.toLocaleString('en-IN')} (${(inputs.annualInboundCalls / 1_000_000).toFixed(2)}M)`}
              onChange={(val) => updateField('annualInboundCalls', val)}
            />

            <NumberSliderField
              id="suspiciousIncidentRatePct"
              label="Assumed Suspicious-Call Incident Rate"
              description="Assumed percentage of inbound calls leading to a successful fraud loss."
              value={inputs.suspiciousIncidentRatePct}
              min={0.01}
              max={1.0}
              step={0.01}
              unitLabel="%"
              formattedHelper={`${formatIncidentCount(outputs.estimatedSuspiciousIncidents)} / yr`}
              onChange={(val) => updateField('suspiciousIncidentRatePct', val)}
            />

            <NumberSliderField
              id="avgLossPerIncidentInr"
              label="Average Loss per Successful Incident"
              description="Assumed average financial loss per unmitigated incident (INR)."
              value={inputs.avgLossPerIncidentInr}
              min={10_000}
              max={1_000_000}
              step={5_000}
              unitLabel="INR"
              formattedHelper={formatInrCompact(inputs.avgLossPerIncidentInr)}
              onChange={(val) => updateField('avgLossPerIncidentInr', val)}
            />

            <NumberSliderField
              id="voiceFraudSharePct"
              label="Estimated Voice-Fraud Share"
              description="Assumed percentage of modeled fraud exposure occurring via voice channels."
              value={inputs.voiceFraudSharePct}
              min={5}
              max={100}
              step={1}
              unitLabel="%"
              formattedHelper={formatInrCompact(outputs.addressableVoiceExposureInr)}
              onChange={(val) => updateField('voiceFraudSharePct', val)}
            />

            <NumberSliderField
              id="interventionEffectivenessPct"
              label="Assumed Intervention Effectiveness"
              description="Illustrative share of addressable voice fraud prevented by controls."
              value={inputs.interventionEffectivenessPct}
              min={5}
              max={95}
              step={1}
              unitLabel="%"
              formattedHelper={formatInrCompact(outputs.illustrativePreventedLossInr)}
              onChange={(val) => updateField('interventionEffectivenessPct', val)}
            />

            <NumberSliderField
              id="annualSolutionCostInr"
              label="Assumed Annual Solution Cost"
              description="Estimated yearly platform licensing, integration, and operations cost (INR)."
              value={inputs.annualSolutionCostInr}
              min={500_000}
              max={100_000_000}
              step={500_000}
              unitLabel="INR"
              formattedHelper={formatInrCompact(inputs.annualSolutionCostInr)}
              onChange={(val) => updateField('annualSolutionCostInr', val)}
            />
          </div>
        </section>

        {/* Right: Output KPIs + Comparison Chart */}
        <div className="space-y-6 xl:col-span-7">
          <section
            aria-label="Illustrative calculation outputs"
            className="rounded-xl border border-vg-border bg-vg-panel p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-vg-border pb-3">
              <div>
                <h2 className="text-base font-semibold text-vg-text">
                  Illustrative Exposure &amp; Impact Summary
                </h2>
                <p className="text-xs text-vg-muted">
                  Results are illustrative projections derived strictly from your inputs above.
                </p>
              </div>
              <SimulatedDataBadge label="Illustrative Results" />
            </div>

            <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl border border-vg-border bg-vg-card p-4">
                <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
                  Estimated Suspicious Incidents
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-vg-text tabular-nums">
                  {formatIncidentCount(outputs.estimatedSuspiciousIncidents)}
                </p>
                <p className="mt-1 text-[11px] text-vg-muted">
                  Illustrative annual incident volume
                </p>
              </div>

              <div className="rounded-xl border border-vg-border bg-vg-card p-4">
                <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
                  Estimated Annual Exposure
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-blue-400 tabular-nums">
                  {formatInrCompact(outputs.estimatedAnnualFraudExposureInr)}
                </p>
                <p className="mt-1 font-mono text-[11px] text-vg-muted">
                  {formatInr(outputs.estimatedAnnualFraudExposureInr)}
                </p>
              </div>

              <div className="rounded-xl border border-vg-border bg-vg-card p-4">
                <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
                  Addressable Voice Exposure
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-vg-cyan tabular-nums">
                  {formatInrCompact(outputs.addressableVoiceExposureInr)}
                </p>
                <p className="mt-1 font-mono text-[11px] text-vg-muted">
                  {formatInr(outputs.addressableVoiceExposureInr)}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-500/25 bg-vg-card p-4">
                <p className="text-[11px] font-semibold tracking-wider text-emerald-300/90 uppercase">
                  Illustrative Prevented Loss
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-emerald-300 tabular-nums">
                  {formatInrCompact(outputs.illustrativePreventedLossInr)}
                </p>
                <p className="mt-1 font-mono text-[11px] text-vg-muted">
                  {formatInr(outputs.illustrativePreventedLossInr)}
                </p>
              </div>

              <div
                className={`rounded-xl border bg-vg-card p-4 ${
                  outputs.estimatedNetBenefitInr >= 0
                    ? 'border-vg-cyan/30'
                    : 'border-rose-500/35'
                }`}
              >
                <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
                  Estimated Net Benefit
                </p>
                <p
                  className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
                    outputs.estimatedNetBenefitInr >= 0 ? 'text-vg-cyan' : 'text-rose-300'
                  }`}
                >
                  {formatInrCompact(outputs.estimatedNetBenefitInr)}
                </p>
                <p className="mt-1 font-mono text-[11px] text-vg-muted">
                  {formatInr(outputs.estimatedNetBenefitInr)}
                </p>
              </div>

              <div className="rounded-xl border border-vg-border bg-vg-card p-4">
                <p className="text-[11px] font-semibold tracking-wider text-vg-muted uppercase">
                  Illustrative ROI &amp; Payback
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-vg-text tabular-nums">
                  {outputs.estimatedRoiPct !== null
                    ? `${outputs.estimatedRoiPct.toFixed(1)}%`
                    : 'N/A'}
                </p>
                <p className="mt-1 text-[11px] text-vg-cyan">
                  Payback:{' '}
                  {outputs.paybackMonths !== null
                    ? `${outputs.paybackMonths.toFixed(1)} months`
                    : 'Not reached'}
                </p>
              </div>
            </div>
          </section>

          <ExposureComparisonChart
            annualExposureInr={outputs.estimatedAnnualFraudExposureInr}
            addressableExposureInr={outputs.addressableVoiceExposureInr}
            preventedLossInr={outputs.illustrativePreventedLossInr}
            solutionCostInr={inputs.annualSolutionCostInr}
          />
        </div>
      </div>

      {/* Transparent Formulas & Methodology Section */}
      <section className="rounded-xl border border-vg-border bg-vg-panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-vg-border pb-3">
          <div>
            <h2 className="text-base font-semibold text-vg-text">
              Transparent Formulas &amp; Methodology
            </h2>
            <p className="text-xs text-vg-muted">
              Every figure above is computed deterministically from your assumptions. Nothing is a
              guaranteed financial outcome.
            </p>
          </div>
          <SimulatedDataBadge label="Illustrative Formulas" />
        </div>

        <div className="mt-4 grid gap-3.5 md:grid-cols-2">
          {formulaRows.map((row) => (
            <div
              key={row.title}
              className="rounded-lg border border-vg-border bg-vg-card p-4"
            >
              <p className="text-xs font-semibold text-vg-text">{row.title}</p>
              <p className="mt-1.5 rounded border border-vg-border bg-vg-input px-2.5 py-1.5 font-mono text-[11px] text-vg-cyan">
                {row.formula}
              </p>
              <p className="mt-1.5 font-mono text-[11px] text-vg-text/90">{row.calculation}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-vg-muted">{row.explanation}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
