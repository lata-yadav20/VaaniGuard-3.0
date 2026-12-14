import type {
  RiskTier,
  TrustBridgeCase,
  TrustBridgeCaseStatus,
  TrustBridgeMethod,
} from '../types';

export interface CreateTrustBridgeCaseInput {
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
}

function nowStamp(): string {
  const now = new Date();
  const date = now.toISOString().slice(0, 10);
  const time = now.toTimeString().slice(0, 5);
  return `${date} ${time}`;
}

function shortTime(): string {
  return new Date().toTimeString().slice(0, 5);
}

export function suggestNextCaseId(cases: TrustBridgeCase[]): string {
  const maxSuffix = cases.reduce((max, item) => {
    const match = item.caseId.match(/(\d+)$/);
    const num = match ? Number(match[1]) : 100;
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 105);
  return `TB-2026-${String(maxSuffix + 1).padStart(4, '0')}`;
}

export function computeTrustBridgeStats(cases: TrustBridgeCase[]) {
  return {
    total: cases.length,
    pending: cases.filter((c) => c.customerVerificationStatus === 'Pending').length,
    passed: cases.filter((c) => c.customerVerificationStatus === 'Verification passed').length,
    failedOrExpired: cases.filter(
      (c) =>
        c.customerVerificationStatus === 'Verification failed' ||
        c.customerVerificationStatus === 'Expired'
    ).length,
    escalated: cases.filter((c) => c.customerVerificationStatus === 'Escalated').length,
  };
}

export function createSimulatedTrustBridgeCase(
  input: CreateTrustBridgeCaseInput
): TrustBridgeCase {
  const fullStamp = nowStamp();
  const time = shortTime();
  const cleanId = input.caseId.trim();

  return {
    caseId: cleanId,
    relatedRequestRef: input.relatedRequestRef.trim(),
    customerAlias: input.customerAlias.trim() || 'Fictional Customer — Demo Profile',
    accountSegment: input.accountSegment.trim() || 'Retail Core',
    riskLevel: input.riskLevel,
    simulatedVoiceScore: Math.max(0, Math.min(100, input.simulatedVoiceScore)),
    requestedAction: input.requestedAction.trim(),
    verificationReason: input.verificationReason.trim(),
    customerVerificationStatus: input.customerVerificationStatus,
    verificationMethod: input.verificationMethod,
    verifiedDirectoryRef: 'Bank Core Verified Directory (Simulated — Never caller-supplied)',
    createdAt: fullStamp,
    updatedAt: fullStamp,
    timeline: [
      {
        id: `TL-${Date.now()}`,
        timestamp: time,
        actor: 'Fraud Analyst (Simulated)',
        eventType: 'Case Created',
        summary: `Simulated verification case created with status "${input.customerVerificationStatus}" via "${input.verificationMethod}".`,
        reason: input.verificationReason.trim(),
      },
    ],
    notes: [],
    decisionHistory:
      input.customerVerificationStatus !== 'Pending'
        ? [
            {
              id: `DEC-${Date.now()}`,
              timestamp: time,
              previousStatus: 'Pending',
              newStatus: input.customerVerificationStatus,
              methodUsed: input.verificationMethod,
              reason: input.verificationReason.trim(),
              analystName: 'Fraud Analyst (Simulated)',
            },
          ]
        : [],
    auditTrail: [
      `[${time}] SIMULATED CASE CREATED: ${cleanId} (${input.riskLevel} Risk · Score ${input.simulatedVoiceScore}) · Method: ${input.verificationMethod}`,
    ],
  };
}

export function applyCaseStatusUpdate(
  existing: TrustBridgeCase,
  nextStatus: TrustBridgeCaseStatus,
  nextMethod: TrustBridgeMethod,
  reason: string,
  analystName = 'Fraud Analyst (Simulated)'
): TrustBridgeCase {
  const fullStamp = nowStamp();
  const time = shortTime();
  const cleanReason = reason.trim();

  return {
    ...existing,
    customerVerificationStatus: nextStatus,
    verificationMethod: nextMethod,
    updatedAt: fullStamp,
    timeline: [
      ...existing.timeline,
      {
        id: `TL-${Date.now()}`,
        timestamp: time,
        actor: analystName,
        eventType: 'Status Updated',
        summary: `Status updated from "${existing.customerVerificationStatus}" to "${nextStatus}" using "${nextMethod}".`,
        reason: cleanReason,
      },
    ],
    decisionHistory: [
      {
        id: `DEC-${Date.now()}`,
        timestamp: time,
        previousStatus: existing.customerVerificationStatus,
        newStatus: nextStatus,
        methodUsed: nextMethod,
        reason: cleanReason,
        analystName,
      },
      ...existing.decisionHistory,
    ],
    auditTrail: [
      ...existing.auditTrail,
      `[${time}] SIMULATED STATUS CHANGE: ${existing.customerVerificationStatus} -> ${nextStatus} | Method: ${nextMethod} | Reason: ${cleanReason}`,
    ],
  };
}

export function appendSimulatedMethodLog(
  existing: TrustBridgeCase,
  method: TrustBridgeMethod
): TrustBridgeCase {
  const fullStamp = nowStamp();
  const time = shortTime();

  return {
    ...existing,
    verificationMethod: method,
    updatedAt: fullStamp,
    timeline: [
      ...existing.timeline,
      {
        id: `TL-${Date.now()}`,
        timestamp: time,
        actor: 'TrustBridge Simulator',
        eventType: 'Simulated Method Logged',
        summary: `Simulated "${method}" workflow logged locally (no real SMS, push, call, or OTP sent).`,
      },
    ],
    auditTrail: [
      ...existing.auditTrail,
      `[${time}] SIMULATED METHOD DISPATCHED (NO REAL MESSAGE SENT): ${method}`,
    ],
  };
}

export function appendCaseNote(
  existing: TrustBridgeCase,
  noteText: string,
  author = 'Fraud Analyst (Simulated)'
): TrustBridgeCase {
  const fullStamp = nowStamp();
  const time = shortTime();
  const cleanText = noteText.trim();

  return {
    ...existing,
    updatedAt: fullStamp,
    notes: [
      {
        id: `NT-${Date.now()}`,
        timestamp: time,
        author,
        text: cleanText,
      },
      ...existing.notes,
    ],
    timeline: [
      ...existing.timeline,
      {
        id: `TL-${Date.now() + 1}`,
        timestamp: time,
        actor: author,
        eventType: 'Note Added',
        summary: cleanText,
      },
    ],
    auditTrail: [...existing.auditTrail, `[${time}] ANALYST NOTE: ${cleanText}`],
  };
}
