import type {
  CallerVerificationState,
  EvaluatedPolicyRule,
  IntentCategory,
  IntentLockDecision,
  IntentLockEvaluation,
  IntentLockPolicyConfig,
} from '../types';
import { formatInr } from './fraudLoss';
import { classifyRiskScore } from './neurocallSim';

export const DEFAULT_POLICY_CONFIG: IntentLockPolicyConfig = {
  verifyRiskThreshold: 45,
  holdRiskThreshold: 70,
  escalateRiskThreshold: 85,
  highValueThresholdInr: 500_000,
  protectSensitiveIntentsWithoutAuth: true,
};

const SENSITIVE_INTENTS = new Set<IntentCategory>([
  'Beneficiary Addition',
  'Wire Transfer Request',
  'Mobile Number Change',
  'PIN Reset',
  'Account Recovery',
  'Payment Limit Increase',
  'Credential Recovery',
]);

const DECISION_PRIORITY: Record<IntentLockDecision, number> = {
  'Allow under normal bank policy': 0,
  'Require independent verification': 1,
  'Hold for additional review': 2,
  'Escalate to human fraud analysts': 3,
};

export interface EvaluableIntentInput {
  intentCategory: IntentCategory;
  verificationStatus: CallerVerificationState;
  neuroCallRiskScore: number;
  transactionValueInr: number;
  unusualIndicators: string[];
}

export function evaluateIntentLockPolicy(
  input: EvaluableIntentInput,
  policy: IntentLockPolicyConfig
): IntentLockEvaluation {
  const isVerified = input.verificationStatus === 'Verified (Bank-Approved)';
  const isSensitive = SENSITIVE_INTENTS.has(input.intentCategory);
  const isHighValue = input.transactionValueInr >= policy.highValueThresholdInr;
  const indicatorCount = input.unusualIndicators.length;

  const rules: EvaluatedPolicyRule[] = [
    {
      id: 'POL-01',
      name: 'Critical Simulated Voice-Risk Escalation',
      conditionSummary: `NeuroCall simulated score ≥ ${policy.escalateRiskThreshold}`,
      triggered: input.neuroCallRiskScore >= policy.escalateRiskThreshold,
      resultingDecision: 'Escalate to human fraud analysts',
      reason:
        input.neuroCallRiskScore >= policy.escalateRiskThreshold
          ? `Simulated risk score (${input.neuroCallRiskScore}) met or exceeded the critical escalation threshold (${policy.escalateRiskThreshold}).`
          : `Simulated risk score (${input.neuroCallRiskScore}) is below critical escalation threshold (${policy.escalateRiskThreshold}).`,
    },
    {
      id: 'POL-02',
      name: 'High-Value Transaction Control',
      conditionSummary: `Value ≥ ${formatInr(policy.highValueThresholdInr)} without full verification or with elevated risk`,
      triggered: isHighValue && (!isVerified || input.neuroCallRiskScore >= policy.verifyRiskThreshold),
      resultingDecision:
        !isVerified && indicatorCount >= 2
          ? 'Escalate to human fraud analysts'
          : !isVerified
          ? 'Require independent verification'
          : 'Hold for additional review',
      reason:
        isHighValue && (!isVerified || input.neuroCallRiskScore >= policy.verifyRiskThreshold)
          ? `Transaction value (${formatInr(input.transactionValueInr)}) exceeds ${formatInr(policy.highValueThresholdInr)} while caller verification is "${input.verificationStatus}".`
          : `High-value dual control threshold not violated (${formatInr(input.transactionValueInr)}).`,
    },
    {
      id: 'POL-03',
      name: 'High-Risk Hold Threshold',
      conditionSummary: `NeuroCall simulated score ≥ ${policy.holdRiskThreshold}`,
      triggered: input.neuroCallRiskScore >= policy.holdRiskThreshold,
      resultingDecision: 'Hold for additional review',
      reason:
        input.neuroCallRiskScore >= policy.holdRiskThreshold
          ? `Simulated risk score (${input.neuroCallRiskScore}) reached the hold threshold (${policy.holdRiskThreshold}).`
          : `Simulated risk score (${input.neuroCallRiskScore}) is below the hold threshold (${policy.holdRiskThreshold}).`,
    },
    {
      id: 'POL-04',
      name: 'Sensitive Intent Independent Verification Mandate',
      conditionSummary:
        'Sensitive account/channel change requested without bank-approved verification',
      triggered:
        policy.protectSensitiveIntentsWithoutAuth && isSensitive && !isVerified,
      resultingDecision: 'Require independent verification',
      reason:
        policy.protectSensitiveIntentsWithoutAuth && isSensitive && !isVerified
          ? `"${input.intentCategory}" is a sensitive banking action and caller status is "${input.verificationStatus}". Low voice-risk scores cannot substitute for independent verification.`
          : isVerified
          ? 'Bank-approved verification confirmed for this request.'
          : 'Intent is non-sensitive or sensitive-intent guard is disabled.',
    },
    {
      id: 'POL-05',
      name: 'Unusual Request Indicator Aggregator',
      conditionSummary: '1 indicator → verify; 2+ unusual indicators → hold for review',
      triggered: indicatorCount >= 1,
      resultingDecision:
        indicatorCount >= 2
          ? 'Hold for additional review'
          : 'Require independent verification',
      reason:
        indicatorCount >= 2
          ? `${indicatorCount} unusual request indicators detected, triggering mandatory review hold.`
          : indicatorCount === 1
          ? `1 unusual request indicator detected ("${input.unusualIndicators[0]}"), requiring independent verification.`
          : 'No unusual request indicators flagged.',
    },
    {
      id: 'POL-06',
      name: 'Moderate Risk Step-Up Verification',
      conditionSummary: `NeuroCall simulated score ≥ ${policy.verifyRiskThreshold}`,
      triggered: input.neuroCallRiskScore >= policy.verifyRiskThreshold,
      resultingDecision: 'Require independent verification',
      reason:
        input.neuroCallRiskScore >= policy.verifyRiskThreshold
          ? `Simulated risk score (${input.neuroCallRiskScore}) meets step-up threshold (${policy.verifyRiskThreshold}).`
          : `Simulated risk score (${input.neuroCallRiskScore}) is below step-up threshold (${policy.verifyRiskThreshold}).`,
    },
  ];

  const triggeredRules = rules.filter((r) => r.triggered);

  // Determine strictest triggered policy decision
  let decision: IntentLockDecision = 'Allow under normal bank policy';
  for (const rule of triggeredRules) {
    if (
      rule.resultingDecision &&
      DECISION_PRIORITY[rule.resultingDecision] > DECISION_PRIORITY[decision]
    ) {
      decision = rule.resultingDecision;
    }
  }

  // Baseline rule POL-07 fires only if no restrictive rules fired
  const baselineRule: EvaluatedPolicyRule = {
    id: 'POL-07',
    name: 'Verified Low-Risk Baseline Policy',
    conditionSummary: 'Bank-approved verification + low simulated risk + no unusual indicators',
    triggered: triggeredRules.length === 0,
    resultingDecision: 'Allow under normal bank policy',
    reason:
      triggeredRules.length === 0
        ? 'No risk or verification policy rules were violated; request may proceed under standard banking policy.'
        : 'Superseded by higher-priority risk or verification rules above.',
  };

  const allRules = [...rules, baselineRule];
  const finalTriggered = allRules.filter((r) => r.triggered);

  const explanationSummary =
    triggeredRules.length === 0
      ? 'Request passed all threshold, sensitive-intent, and unusual-indicator checks with bank-approved verification.'
      : `${triggeredRules.length} policy rule${
          triggeredRules.length === 1 ? '' : 's'
        } triggered (${triggeredRules.map((r) => r.id).join(', ')}), resulting in "${decision}".`;

  return {
    decision,
    riskTier: classifyRiskScore(input.neuroCallRiskScore),
    triggeredRules: finalTriggered,
    allRules,
    explanationSummary,
  };
}
