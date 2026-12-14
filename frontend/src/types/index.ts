export type NeuroCallMode = 'simulated';

export type ModuleId =
  | 'command-centre'
  | 'fraudloss'
  | 'agentshield'
  | 'neurocall'
  | 'intentlock'
  | 'trustbridge'
  | 'evidencetrail';

export type RiskTier = 'Low' | 'Medium' | 'High' | 'Critical';

export type VerificationStatus =
  | 'Verified Safe'
  | 'Challenge Sent'
  | 'Blocked Fraud'
  | 'Escalated';

export type TimeframeKey = '24h' | '7d' | '30d';

export interface PlatformModule {
  id: ModuleId;
  name: string;
  shortLabel: string;
  description: string;
  stageLabel: string;
  implemented: boolean;
}

export interface ExecutiveMetric {
  id: 'monitored' | 'high-risk' | 'verifications' | 'exposure';
  label: string;
  value: string;
  delta: string;
  subtext: string;
  accent: 'cyan' | 'blue' | 'amber' | 'emerald';
}

export interface RiskDistributionItem {
  tier: RiskTier;
  count: number;
  percentage: number;
  exposureAmount: string;
  description: string;
}

export interface SignalDriver {
  label: string;
  sharePercent: number;
  count: number;
}

export interface SimulatedFraudEvent {
  id: string;
  timestamp: string;
  callerAlias: string;
  accountSegment: string;
  channel: string;
  scenario: string;
  primarySignal: string;
  riskScore: number;
  riskTier: RiskTier;
  recommendedAction: string;
  verificationStatus: VerificationStatus;
  estimatedAmount: number;
  simulatedNotes: string;
}

export interface CommandCentreSnapshot {
  timeframe: TimeframeKey;
  timeframeLabel: string;
  metrics: ExecutiveMetric[];
  riskDistribution: RiskDistributionItem[];
  totalEvaluatedCalls: number;
  signalDrivers: SignalDriver[];
  events: SimulatedFraudEvent[];
}

export interface FraudLossInputs {
  annualInboundCalls: number;
  suspiciousIncidentRatePct: number;
  avgLossPerIncidentInr: number;
  voiceFraudSharePct: number;
  interventionEffectivenessPct: number;
  annualSolutionCostInr: number;
}

export interface FraudLossOutputs {
  estimatedSuspiciousIncidents: number;
  estimatedAnnualFraudExposureInr: number;
  addressableVoiceExposureInr: number;
  illustrativePreventedLossInr: number;
  estimatedNetBenefitInr: number;
  estimatedRoiPct: number | null;
  paybackMonths: number | null;
}

export interface FraudLossPreset {
  id: string;
  label: string;
  description: string;
  inputs: FraudLossInputs;
}

export type TrainingDifficulty = 'Foundation' | 'Intermediate' | 'Advanced';

export interface DialogueTurn {
  speaker: 'Fictional Caller' | 'Bank Employee';
  line: string;
}

export interface TrainingOption {
  id: string;
  label: string;
  isSafe: boolean;
  points: number;
  feedback: string;
  policyPrinciple: string;
}

export interface SimulatedSignalSnapshot {
  riskLevel: RiskTier;
  simulatedScore: number;
  primaryIndicator: string;
  telemetrySummary: string;
}

export interface TrainingScenario {
  id: string;
  code: string;
  title: string;
  category: string;
  difficulty: TrainingDifficulty;
  estimatedMinutes: number;
  callerProfile: string;
  requestedAction: string;
  simulatedSignal: SimulatedSignalSnapshot;
  dialogue: DialogueTurn[];
  options: TrainingOption[];
  bestPracticeSummary: string;
}

export interface TrainingAttempt {
  id: string;
  scenarioId: string;
  scenarioCode: string;
  scenarioTitle: string;
  difficulty: TrainingDifficulty;
  riskLevel: RiskTier;
  selectedOptionId: string;
  selectedOptionLabel: string;
  isSafe: boolean;
  pointsEarned: number;
  attemptedAt: string;
}

export type CallOriginType =
  | 'Domestic PSTN'
  | 'Mobile App VoIP'
  | 'Masked International Trunk'
  | 'Unverified SIP Gateway';

export type RequestedBankingAction =
  | 'Routine Balance Inquiry'
  | 'Update Registered Mobile Number'
  | 'Password Reset Override'
  | 'High-Value RTGS Wire'
  | 'New Beneficiary & Limit Waiver';

export interface NeuroCallSignalInput {
  syntheticVoiceLikelihood: number;
  callerIdSpoofConfidence: number;
  acousticStressLevel: number;
  backgroundCoachingScore: number;
  channelAnomalyScore: number;
  originType: CallOriginType;
  requestedAction: RequestedBankingAction;
  callerAlias: string;
  accountSegment: string;
}

export interface NeuroCallScenarioPreset {
  id: string;
  label: string;
  summary: string;
  input: NeuroCallSignalInput;
}

export interface SignalContribution {
  key: string;
  label: string;
  rawValue: number;
  weightPct: number;
  weightedPoints: number;
  severity: RiskTier;
  explanation: string;
  analystGuidance: string;
}

export interface NeuroCallEvaluationResult {
  overallScore: number;
  riskTier: RiskTier;
  signalBreakdown: SignalContribution[];
  recommendedTriage: string;
  mandatoryControlNote: string;
}

export interface SimulatedApiExchange {
  simulationId: string;
  executedAt: string;
  simulatedEndpoint: string;
  statusLabel: string;
  simulatedLatencyMs: number;
  requestPayload: Record<string, unknown>;
  responsePayload: Record<string, unknown>;
}

export type AnalystDisposition =
  | 'Route to TrustBridge Challenge'
  | 'Hold & Escalate to Fraud Ops'
  | 'Approve After Independent Check'
  | 'Monitor — Low Risk Baseline';

export interface SandboxInvestigationEntry {
  id: string;
  timestamp: string;
  presetLabel: string;
  callerAlias: string;
  requestedAction: RequestedBankingAction;
  overallScore: number;
  riskTier: RiskTier;
  disposition: AnalystDisposition;
  analystNotes: string;
}

export type IntentCategory =
  | 'Beneficiary Addition'
  | 'Wire Transfer Request'
  | 'Mobile Number Change'
  | 'PIN Reset'
  | 'Account Recovery'
  | 'Payment Limit Increase'
  | 'Credential Recovery'
  | 'Routine Balance Enquiry';

export type CallerVerificationState =
  | 'Unverified'
  | 'Partial KBA Only'
  | 'Verified (Bank-Approved)';

export type IntentLockDecision =
  | 'Allow under normal bank policy'
  | 'Require independent verification'
  | 'Hold for additional review'
  | 'Escalate to human fraud analysts';

export interface IntentLockRequestScenario {
  id: string;
  code: string;
  intentCategory: IntentCategory;
  title: string;
  requestedAction: string;
  callerAlias: string;
  accountSegment: string;
  channel: string;
  verificationStatus: CallerVerificationState;
  neuroCallRiskScore: number;
  transactionValueInr: number;
  unusualIndicators: string[];
  applicableRuleIds: string[];
  summaryNotes: string;
}

export interface IntentLockPolicyConfig {
  verifyRiskThreshold: number;
  holdRiskThreshold: number;
  escalateRiskThreshold: number;
  highValueThresholdInr: number;
  protectSensitiveIntentsWithoutAuth: boolean;
}

export interface EvaluatedPolicyRule {
  id: string;
  name: string;
  conditionSummary: string;
  triggered: boolean;
  resultingDecision: IntentLockDecision | null;
  reason: string;
}

export interface IntentLockEvaluation {
  decision: IntentLockDecision;
  riskTier: RiskTier;
  triggeredRules: EvaluatedPolicyRule[];
  allRules: EvaluatedPolicyRule[];
  explanationSummary: string;
}

export interface IntentLockAuditEntry {
  id: string;
  timestamp: string;
  requestCode: string;
  intentCategory: IntentCategory;
  callerAlias: string;
  transactionValueInr: number;
  neuroCallRiskScore: number;
  engineDecision: IntentLockDecision;
  analystFinalDecision: IntentLockDecision;
  triggeredRuleIds: string[];
  analystNotes: string;
  isOverride: boolean;
}

export type TrustBridgeMethod =
  | 'Registered banking-app push approval'
  | 'Callback using an independently verified bank directory'
  | 'Branch/manual verification'
  | 'Escalation to a senior analyst';

export type TrustBridgeCaseStatus =
  | 'Pending'
  | 'Verification passed'
  | 'Verification failed'
  | 'Expired'
  | 'Escalated';

export interface TrustBridgeTimelineItem {
  id: string;
  timestamp: string;
  actor: string;
  eventType:
    | 'Case Created'
    | 'Simulated Method Logged'
    | 'Status Updated'
    | 'Note Added';
  summary: string;
  reason?: string;
}

export interface TrustBridgeNote {
  id: string;
  timestamp: string;
  author: string;
  text: string;
}

export interface TrustBridgeDecisionRecord {
  id: string;
  timestamp: string;
  previousStatus: TrustBridgeCaseStatus;
  newStatus: TrustBridgeCaseStatus;
  methodUsed: TrustBridgeMethod;
  reason: string;
  analystName: string;
}

export interface TrustBridgeCase {
  caseId: string;
  relatedRequestRef: string;
  customerAlias: string;
  accountSegment: string;
  riskLevel: RiskTier;
  simulatedVoiceScore: number;
  requestedAction: string;
  verificationReason: string;
  customerVerificationStatus: TrustBridgeCaseStatus;
  verificationMethod: TrustBridgeMethod;
  verifiedDirectoryRef: string;
  createdAt: string;
  updatedAt: string;
  timeline: TrustBridgeTimelineItem[];
  notes: TrustBridgeNote[];
  decisionHistory: TrustBridgeDecisionRecord[];
  auditTrail: string[];
}

export type EvidenceSourceModule =
  | 'NeuroCall Sandbox'
  | 'IntentLock Engine'
  | 'TrustBridge Portal'
  | 'AgentShield Simulator';

export type EvidenceReviewStatus = 'Pending Review' | 'Reviewed' | 'Escalated';

export type AuditActionType =
  | 'Case created'
  | 'Risk evaluated'
  | 'Verification requested'
  | 'Verification status changed'
  | 'Analyst note added'
  | 'Case escalated'
  | 'Review completed';

export interface EvidenceAuditEvent {
  id: string;
  timestamp: string;
  action: AuditActionType;
  source: EvidenceSourceModule;
  relatedCaseId: string;
  description: string;
}

export interface EvidenceTimelineItem {
  id: string;
  timestamp: string;
  source: EvidenceSourceModule;
  action: AuditActionType;
  detail: string;
}

export interface EvidenceRecord {
  evidenceId: string;
  relatedCaseId: string;
  sourceModule: EvidenceSourceModule;
  eventType: string;
  riskLevel: RiskTier;
  simulatedRiskScore: number;
  timestamp: string;
  dateKey: string;
  reviewStatus: EvidenceReviewStatus;
  originalSimulatedEvent: string;
  riskIndicators: string[];
  policyDecision: string;
  verificationStatus: string;
  analystNotes: string[];
  timeline: EvidenceTimelineItem[];
  auditHistory: EvidenceAuditEvent[];
}

export interface EvidenceFilterState {
  searchQuery: string;
  caseIdQuery: string;
  riskLevel: 'All' | RiskTier;
  sourceModule: 'All' | EvidenceSourceModule;
  reviewStatus: 'All' | EvidenceReviewStatus;
  dateFrom: string;
  dateTo: string;
}
