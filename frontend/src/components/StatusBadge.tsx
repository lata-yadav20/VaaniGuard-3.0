import type {
  EvidenceReviewStatus,
  IntentLockDecision,
  RiskTier,
  TrainingDifficulty,
  TrustBridgeCaseStatus,
  VerificationStatus,
} from '../types';

const RISK_STYLES: Record<RiskTier, string> = {
  Low: 'border-cyan-400/25 bg-cyan-500/8 text-cyan-300',
  Medium: 'border-blue-500/30 bg-blue-500/10 text-blue-300',
  High: 'border-amber-400/30 bg-amber-500/10 text-amber-300',
  Critical: 'border-rose-500/35 bg-rose-500/10 text-rose-300',
};

const VERIFICATION_STYLES: Record<VerificationStatus, string> = {
  'Verified Safe': 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300',
  'Challenge Sent': 'border-cyan-400/25 bg-cyan-500/10 text-cyan-300',
  'Blocked Fraud': 'border-rose-500/30 bg-rose-500/10 text-rose-300',
  Escalated: 'border-amber-400/30 bg-amber-500/10 text-amber-300',
};

const DIFFICULTY_STYLES: Record<TrainingDifficulty, string> = {
  Foundation: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  Intermediate: 'border-blue-500/30 bg-blue-500/10 text-blue-300',
  Advanced: 'border-amber-400/30 bg-amber-500/10 text-amber-300',
};

const INTENT_DECISION_STYLES: Record<IntentLockDecision, string> = {
  'Allow under normal bank policy':
    'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  'Require independent verification':
    'border-cyan-400/35 bg-cyan-500/10 text-cyan-300',
  'Hold for additional review':
    'border-amber-400/35 bg-amber-500/10 text-amber-300',
  'Escalate to human fraud analysts':
    'border-rose-500/40 bg-rose-500/10 text-rose-300',
};

const TRUSTBRIDGE_STATUS_STYLES: Record<TrustBridgeCaseStatus, string> = {
  Pending: 'border-cyan-400/35 bg-cyan-500/10 text-cyan-300',
  'Verification passed': 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  'Verification failed': 'border-rose-500/40 bg-rose-500/10 text-rose-300',
  Expired: 'border-slate-500/40 bg-slate-500/10 text-slate-300',
  Escalated: 'border-amber-400/35 bg-amber-500/10 text-amber-300',
};

const EVIDENCE_REVIEW_STYLES: Record<EvidenceReviewStatus, string> = {
  'Pending Review': 'border-cyan-400/35 bg-cyan-500/10 text-cyan-300',
  Reviewed: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  Escalated: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
};

export function RiskBadge({ tier, score }: { tier: RiskTier; score?: number }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${RISK_STYLES[tier]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      <span>{tier}</span>
      {score !== undefined ? <span className="font-mono opacity-85">({score})</span> : null}
    </span>
  );
}

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${VERIFICATION_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

export function DifficultyBadge({ difficulty }: { difficulty: TrainingDifficulty }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${DIFFICULTY_STYLES[difficulty]}`}
    >
      {difficulty}
    </span>
  );
}

export function IntentDecisionBadge({ decision }: { decision: IntentLockDecision }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${INTENT_DECISION_STYLES[decision]}`}
    >
      {decision}
    </span>
  );
}

export function TrustBridgeStatusBadge({ status }: { status: TrustBridgeCaseStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${TRUSTBRIDGE_STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

export function EvidenceReviewBadge({ status }: { status: EvidenceReviewStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${EVIDENCE_REVIEW_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

export function SimulatedDataBadge({ label = 'Simulated Data' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-vg-border bg-vg-input px-2 py-0.5 text-[11px] font-medium tracking-wide text-vg-cyan uppercase">
      <span className="h-1.5 w-1.5 rounded-full bg-vg-cyan" />
      {label}
    </span>
  );
}
