import type {
  CallOriginType,
  NeuroCallEvaluationResult,
  NeuroCallScenarioPreset,
  NeuroCallSignalInput,
  RequestedBankingAction,
  RiskTier,
  SignalContribution,
  SimulatedApiExchange,
} from '../types';

export const CALL_ORIGIN_OPTIONS: CallOriginType[] = [
  'Domestic PSTN',
  'Mobile App VoIP',
  'Masked International Trunk',
  'Unverified SIP Gateway',
];

export const REQUESTED_ACTION_OPTIONS: RequestedBankingAction[] = [
  'Routine Balance Inquiry',
  'Update Registered Mobile Number',
  'Password Reset Override',
  'High-Value RTGS Wire',
  'New Beneficiary & Limit Waiver',
];

export const NEUROCALL_SCENARIO_PRESETS: NeuroCallScenarioPreset[] = [
  {
    id: 'sim-exec-wire',
    label: 'Executive Wire Impersonation',
    summary: 'High synthetic modulation + spoofed SIP header on an urgent RTGS transfer.',
    input: {
      syntheticVoiceLikelihood: 91,
      callerIdSpoofConfidence: 88,
      acousticStressLevel: 74,
      backgroundCoachingScore: 28,
      channelAnomalyScore: 84,
      originType: 'Unverified SIP Gateway',
      requestedAction: 'High-Value RTGS Wire',
      callerAlias: 'Fictional Caller #NC-401 (Treasury Impersonation)',
      accountSegment: 'Commercial Treasury',
    },
  },
  {
    id: 'sim-sim-swap',
    label: 'Mobile Number / OTP Hijack',
    summary: 'VoIP relay + carrier-drift anomaly attempting to redirect SMS OTP delivery.',
    input: {
      syntheticVoiceLikelihood: 42,
      callerIdSpoofConfidence: 76,
      acousticStressLevel: 68,
      backgroundCoachingScore: 64,
      channelAnomalyScore: 89,
      originType: 'Masked International Trunk',
      requestedAction: 'Update Registered Mobile Number',
      callerAlias: 'Fictional Caller #NC-218 (OTP Redirection)',
      accountSegment: 'Retail Priority',
    },
  },
  {
    id: 'sim-coercion-payee',
    label: 'Beneficiary Coercion Script',
    summary: 'High background coaching cues and urgency around a new beneficiary waiver.',
    input: {
      syntheticVoiceLikelihood: 67,
      callerIdSpoofConfidence: 62,
      acousticStressLevel: 89,
      backgroundCoachingScore: 85,
      channelAnomalyScore: 58,
      originType: 'Mobile App VoIP',
      requestedAction: 'New Beneficiary & Limit Waiver',
      callerAlias: 'Fictional Caller #NC-509 (Coercion Pretext)',
      accountSegment: 'Senior Banking',
    },
  },
  {
    id: 'sim-borderline-reset',
    label: 'Borderline Password Override',
    summary: 'Moderate metadata drift without obvious synthetic artifacts.',
    input: {
      syntheticVoiceLikelihood: 24,
      callerIdSpoofConfidence: 48,
      acousticStressLevel: 52,
      backgroundCoachingScore: 39,
      channelAnomalyScore: 44,
      originType: 'Mobile App VoIP',
      requestedAction: 'Password Reset Override',
      callerAlias: 'Fictional Caller #NC-312 (Credential Reset)',
      accountSegment: 'Retail Core',
    },
  },
  {
    id: 'sim-clean-baseline',
    label: 'Clean Baseline Enquiry',
    summary: 'Low simulated anomaly signals on a routine domestic balance inquiry.',
    input: {
      syntheticVoiceLikelihood: 11,
      callerIdSpoofConfidence: 9,
      acousticStressLevel: 18,
      backgroundCoachingScore: 6,
      channelAnomalyScore: 12,
      originType: 'Domestic PSTN',
      requestedAction: 'Routine Balance Inquiry',
      callerAlias: 'Fictional Caller #NC-104 (Routine Service)',
      accountSegment: 'Retail Core',
    },
  },
];

const ORIGIN_BONUS: Record<CallOriginType, number> = {
  'Domestic PSTN': 0,
  'Mobile App VoIP': 3,
  'Masked International Trunk': 7,
  'Unverified SIP Gateway': 9,
};

const ACTION_BONUS: Record<RequestedBankingAction, number> = {
  'Routine Balance Inquiry': 0,
  'Password Reset Override': 4,
  'Update Registered Mobile Number': 7,
  'New Beneficiary & Limit Waiver': 8,
  'High-Value RTGS Wire': 9,
};

export function classifyRiskScore(score: number): RiskTier {
  if (score >= 85) return 'Critical';
  if (score >= 65) return 'High';
  if (score >= 35) return 'Medium';
  return 'Low';
}

function classifySignalValue(val: number): RiskTier {
  if (val >= 80) return 'Critical';
  if (val >= 60) return 'High';
  if (val >= 35) return 'Medium';
  return 'Low';
}

export function evaluateSimulatedNeuroCall(
  input: NeuroCallSignalInput
): NeuroCallEvaluationResult {
  const signalSpecs: Array<{
    key: string;
    label: string;
    rawValue: number;
    weightPct: number;
    explanation: string;
    analystGuidance: string;
  }> = [
    {
      key: 'syntheticVoiceLikelihood',
      label: 'Synthetic / Cloned Voice Likelihood (Simulated)',
      rawValue: input.syntheticVoiceLikelihood,
      weightPct: 30,
      explanation:
        'Models spectral and prosody artifacts commonly simulated to represent AI voice synthesis or replay attacks.',
      analystGuidance:
        'High scores warrant immediate voice-channel hold; low scores still NEVER prove caller identity.',
    },
    {
      key: 'callerIdSpoofConfidence',
      label: 'Caller-ID / SIP Header Spoofing (Simulated)',
      rawValue: input.callerIdSpoofConfidence,
      weightPct: 24,
      explanation:
        'Simulates mismatch between displayed CLI/toll-free identity and upstream carrier attestation headers.',
      analystGuidance:
        'Never rely on incoming caller ID. Place an independent callback to a pre-registered directory number.',
    },
    {
      key: 'acousticStressLevel',
      label: 'Acoustic Urgency & Coercion Stress (Simulated)',
      rawValue: input.acousticStressLevel,
      weightPct: 16,
      explanation:
        'Simulates vocal strain, elevated pacing, or artificial urgency cues frequently present in social engineering.',
      analystGuidance:
        'Slow the interaction down, follow standard policy scripts, and never waive cooling-off periods.',
    },
    {
      key: 'backgroundCoachingScore',
      label: 'Background Coaching / Script Cues (Simulated)',
      rawValue: input.backgroundCoachingScore,
      weightPct: 15,
      explanation:
        'Simulates secondary whispered prompts or scripted repetition indicative of third-party coaching.',
      analystGuidance:
        'Watch for coached KBA answers and escalate sensitive account changes to independent out-of-band checks.',
    },
    {
      key: 'channelAnomalyScore',
      label: 'Carrier & Channel Velocity Drift (Simulated)',
      rawValue: input.channelAnomalyScore,
      weightPct: 15,
      explanation:
        'Simulates unusual VoIP routing hops, international trunking, or recent SIM/carrier port indicators.',
      analystGuidance:
        'Block OTP destination changes or credential resets over phone until independent KYC verification completes.',
    },
  ];

  const signalBreakdown: SignalContribution[] = signalSpecs.map((spec) => {
    const clamped = Math.max(0, Math.min(100, spec.rawValue));
    const weightedPoints = Number(((clamped * spec.weightPct) / 100).toFixed(1));
    return {
      key: spec.key,
      label: spec.label,
      rawValue: clamped,
      weightPct: spec.weightPct,
      weightedPoints,
      severity: classifySignalValue(clamped),
      explanation: spec.explanation,
      analystGuidance: spec.analystGuidance,
    };
  });

  const weightedSum = signalBreakdown.reduce((sum, item) => sum + item.weightedPoints, 0);
  const contextAdjustment =
    (ORIGIN_BONUS[input.originType] ?? 0) + (ACTION_BONUS[input.requestedAction] ?? 0);

  // Cap simulated composite score cleanly to [0, 100]
  const overallScore = Math.max(0, Math.min(100, Math.round(weightedSum + contextAdjustment * 0.6)));
  const riskTier = classifyRiskScore(overallScore);

  let recommendedTriage = 'Proceed with standard bank-approved identity verification.';
  if (riskTier === 'Critical') {
    recommendedTriage =
      'Place immediate protective hold on requested action and escalate with out-of-band verification.';
  } else if (riskTier === 'High') {
    recommendedTriage =
      'Refuse voice-only authorization; trigger independent TrustBridge or registered directory callback.';
  } else if (riskTier === 'Medium') {
    recommendedTriage =
      'Apply step-up independent verification before processing any credential or payment action.';
  }

  return {
    overallScore,
    riskTier,
    signalBreakdown,
    recommendedTriage,
    mandatoryControlNote:
      'Simulated Sandbox Rule: Automated scores guide risk awareness only. Never treat a Low score as proof of identity; human analysts enforce bank-approved verification.',
  };
}

export function buildSimulatedApiExchange(
  input: NeuroCallSignalInput,
  evaluation: NeuroCallEvaluationResult,
  presetLabel: string
): SimulatedApiExchange {
  const now = new Date();
  const simId = `SIM-NC-${now.getTime().toString().slice(-6)}`;
  const executedAt = now.toISOString();

  const requestPayload: Record<string, unknown> = {
    is_simulated: true,
    sandbox_mode: 'local_fictional_simulation',
    telephony_connected: false,
    external_api_called: false,
    simulation_id: simId,
    timestamp_utc: executedAt,
    fictional_call_context: {
      scenario_label: presetLabel,
      caller_alias: input.callerAlias,
      account_segment: input.accountSegment,
      origin_type: input.originType,
      requested_banking_action: input.requestedAction,
    },
    simulated_telemetry_inputs: {
      synthetic_voice_likelihood_pct: input.syntheticVoiceLikelihood,
      caller_id_spoof_confidence_pct: input.callerIdSpoofConfidence,
      acoustic_stress_level_pct: input.acousticStressLevel,
      background_coaching_score_pct: input.backgroundCoachingScore,
      channel_anomaly_score_pct: input.channelAnomalyScore,
    },
  };

  const responsePayload: Record<string, unknown> = {
    is_simulated: true,
    telephony_connected: false,
    simulation_id: simId,
    evaluated_at_utc: executedAt,
    simulated_assessment: {
      composite_risk_score: evaluation.overallScore,
      risk_tier: evaluation.riskTier,
      recommended_analyst_triage: evaluation.recommendedTriage,
      human_decision_required: true,
      voice_alone_is_identity_proof: false,
    },
    signal_contributions: evaluation.signalBreakdown.map((item) => ({
      signal: item.key,
      raw_pct: item.rawValue,
      weight_pct: item.weightPct,
      weighted_points: item.weightedPoints,
      severity: item.severity,
    })),
    disclaimer:
      'Fictional sandbox output generated locally in browser memory. No external NeuroCall service or telephony switch was contacted.',
  };

  return {
    simulationId: simId,
    executedAt,
    simulatedEndpoint: 'LOCAL SANDBOX // POST /simulated/neurocall/evaluate (No Network Call)',
    statusLabel: '200 OK · Local Sandbox',
    simulatedLatencyMs: 12 + (evaluation.overallScore % 17),
    requestPayload,
    responsePayload,
  };
}
