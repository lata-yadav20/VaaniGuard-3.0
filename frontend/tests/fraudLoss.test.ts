import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateFraudLoss,
  DEFAULT_FRAUD_LOSS_INPUTS,
  formatIncidentCount,
  formatInr,
  formatInrCompact,
} from '../src/utils/fraudLoss.ts';

test('default 1,200,000 calls at 0.08% produces 960 incidents and consistent metrics', () => {
  const result = calculateFraudLoss(DEFAULT_FRAUD_LOSS_INPUTS);

  assert.equal(DEFAULT_FRAUD_LOSS_INPUTS.annualInboundCalls, 1_200_000);
  assert.equal(result.estimatedSuspiciousIncidents, 960);
  assert.equal(result.estimatedAnnualFraudExposureInr, 120_000_000); // ₹12.00 Cr
  assert.equal(result.addressableVoiceExposureInr, 78_000_000); // ₹7.80 Cr (65%)
  assert.equal(result.illustrativePreventedLossInr, 54_600_000); // ₹5.46 Cr (70%)
  assert.equal(result.estimatedNetBenefitInr, 42_600_000); // ₹4.26 Cr after ₹1.20 Cr cost
  assert.equal(result.estimatedRoiPct, 355);
  assert.ok(result.paybackMonths !== null);
  assert.ok(Math.abs(result.paybackMonths - (12_000_000 / 54_600_000) * 12) < 1e-9);
});

test('12,000,000 calls at 0.08% produces 9,600 incidents and scales all outputs 10x', () => {
  const result = calculateFraudLoss({
    ...DEFAULT_FRAUD_LOSS_INPUTS,
    annualInboundCalls: 12_000_000,
  });

  assert.equal(result.estimatedSuspiciousIncidents, 9_600);
  assert.equal(result.estimatedAnnualFraudExposureInr, 1_200_000_000); // ₹120.00 Cr
  assert.equal(result.addressableVoiceExposureInr, 780_000_000); // ₹78.00 Cr
  assert.equal(result.illustrativePreventedLossInr, 546_000_000); // ₹54.60 Cr
  assert.equal(result.estimatedNetBenefitInr, 534_000_000); // ₹53.40 Cr
  assert.equal(result.estimatedRoiPct, 4450);
  assert.ok(result.paybackMonths !== null);
  assert.ok(Math.abs(result.paybackMonths - (12_000_000 / 546_000_000) * 12) < 1e-9);
});

test('handles small and fractional percentage rates accurately', () => {
  const result = calculateFraudLoss({
    annualInboundCalls: 105_000,
    suspiciousIncidentRatePct: 0.05,
    avgLossPerIncidentInr: 100_000,
    voiceFraudSharePct: 50,
    interventionEffectivenessPct: 40,
    annualSolutionCostInr: 500_000,
  });

  assert.equal(result.estimatedSuspiciousIncidents, 52.5);
  assert.equal(formatIncidentCount(result.estimatedSuspiciousIncidents), '52.5');
  assert.equal(result.estimatedAnnualFraudExposureInr, 5_250_000);
  assert.equal(result.addressableVoiceExposureInr, 2_625_000);
  assert.equal(result.illustrativePreventedLossInr, 1_050_000);
  assert.equal(result.estimatedNetBenefitInr, 550_000);
  assert.equal(result.estimatedRoiPct, 110);
});

test('clamps invalid percentages and guards division by zero cleanly', () => {
  const zeroCost = calculateFraudLoss({
    ...DEFAULT_FRAUD_LOSS_INPUTS,
    suspiciousIncidentRatePct: 150,
    voiceFraudSharePct: -10,
    annualSolutionCostInr: 0,
  });

  assert.equal(zeroCost.estimatedSuspiciousIncidents, 1_200_000);
  assert.equal(zeroCost.addressableVoiceExposureInr, 0);
  assert.equal(zeroCost.illustrativePreventedLossInr, 0);
  assert.equal(zeroCost.estimatedRoiPct, null);
  assert.equal(zeroCost.paybackMonths, null);
});

test('formats INR currency and compact Indian units accurately', () => {
  assert.equal(formatInr(125_000), '₹1,25,000');
  assert.equal(formatInrCompact(120_000_000), '₹12.00 Cr');
  assert.equal(formatInrCompact(7_500_000), '₹75.00 L');
});
