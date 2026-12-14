import type { FraudLossInputs, FraudLossOutputs, FraudLossPreset } from '../types';

export const DEFAULT_FRAUD_LOSS_INPUTS: FraudLossInputs = {
  annualInboundCalls: 1_200_000,
  suspiciousIncidentRatePct: 0.08,
  avgLossPerIncidentInr: 125_000,
  voiceFraudSharePct: 65,
  interventionEffectivenessPct: 70,
  annualSolutionCostInr: 12_000_000,
};

export const FRAUD_LOSS_PRESETS: FraudLossPreset[] = [
  {
    id: 'regional-fictional',
    label: 'Fictional Regional Bank',
    description: '1.2M annual inbound calls · 0.08% assumed incident rate',
    inputs: DEFAULT_FRAUD_LOSS_INPUTS,
  },
  {
    id: 'metro-fictional',
    label: 'Fictional Metro Retail Bank',
    description: '4.5M annual inbound calls · higher average ticket size',
    inputs: {
      annualInboundCalls: 4_500_000,
      suspiciousIncidentRatePct: 0.06,
      avgLossPerIncidentInr: 175_000,
      voiceFraudSharePct: 60,
      interventionEffectivenessPct: 68,
      annualSolutionCostInr: 28_000_000,
    },
  },
  {
    id: 'conservative-fictional',
    label: 'Fictional Conservative Case',
    description: 'Lower voice-fraud share & cautious 45% effectiveness',
    inputs: {
      annualInboundCalls: 1_200_000,
      suspiciousIncidentRatePct: 0.05,
      avgLossPerIncidentInr: 95_000,
      voiceFraudSharePct: 50,
      interventionEffectivenessPct: 45,
      annualSolutionCostInr: 10_000_000,
    },
  },
];

function roundPrecision(value: number, decimals = 6): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function calculateFraudLoss(inputs: FraudLossInputs): FraudLossOutputs {
  const calls = Math.max(0, inputs.annualInboundCalls);
  const incidentRatePct = Math.max(0, Math.min(100, inputs.suspiciousIncidentRatePct));
  const avgLoss = Math.max(0, inputs.avgLossPerIncidentInr);
  const voiceSharePct = Math.max(0, Math.min(100, inputs.voiceFraudSharePct));
  const effectivenessPct = Math.max(0, Math.min(100, inputs.interventionEffectivenessPct));
  const solutionCost = Math.max(0, inputs.annualSolutionCostInr);

  const estimatedSuspiciousIncidents = roundPrecision((calls * incidentRatePct) / 100, 4);
  const estimatedAnnualFraudExposureInr = roundPrecision(
    estimatedSuspiciousIncidents * avgLoss,
    2
  );
  const addressableVoiceExposureInr = roundPrecision(
    (estimatedAnnualFraudExposureInr * voiceSharePct) / 100,
    2
  );
  const illustrativePreventedLossInr = roundPrecision(
    (addressableVoiceExposureInr * effectivenessPct) / 100,
    2
  );
  const estimatedNetBenefitInr = roundPrecision(
    illustrativePreventedLossInr - solutionCost,
    2
  );

  const estimatedRoiPct =
    solutionCost > 0
      ? roundPrecision((estimatedNetBenefitInr / solutionCost) * 100, 4)
      : null;

  const paybackMonths =
    solutionCost > 0 && illustrativePreventedLossInr > 0
      ? (solutionCost / illustrativePreventedLossInr) * 12
      : null;

  return {
    estimatedSuspiciousIncidents,
    estimatedAnnualFraudExposureInr,
    addressableVoiceExposureInr,
    illustrativePreventedLossInr,
    estimatedNetBenefitInr,
    estimatedRoiPct,
    paybackMonths,
  };
}

export function formatIncidentCount(count: number): string {
  return count.toLocaleString('en-IN', {
    maximumFractionDigits: 1,
  });
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatInrCompact(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1e7) {
    return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`;
  }
  if (abs >= 1e5) {
    return `${sign}₹${(abs / 1e5).toFixed(2)} L`;
  }
  return formatInr(amount);
}
