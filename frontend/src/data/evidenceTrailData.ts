import type { EvidenceAuditEvent, EvidenceRecord } from '../types';

export const INITIAL_EVIDENCE_RECORDS: EvidenceRecord[] = [
  {
    evidenceId: 'EVD-2026-0901',
    relatedCaseId: 'TB-2026-0101',
    sourceModule: 'TrustBridge Portal',
    eventType: 'Independent Callback Escalation',
    riskLevel: 'Critical',
    simulatedRiskScore: 92,
    timestamp: '2026-12-13 09:28',
    dateKey: '2026-12-13',
    reviewStatus: 'Escalated',
    originalSimulatedEvent:
      'Simulated ₹18,50,000 RTGS vendor transfer request flagged for independent verification via Bank Core Corporate Directory #CORP-884.',
    riskIndicators: [
      'Caller-supplied callback number mismatched registered corporate directory',
      'Simulated synthetic-voice artifact score 92/100',
      'Off-hours urgency pretext before treasury cut-off',
    ],
    policyDecision: 'Escalate to human fraud analysts (IntentLock POL-01, POL-02)',
    verificationStatus: 'Escalated',
    analystNotes: [
      'Confirmed caller-provided callback number differed from Bank Core Corporate Directory #CORP-884.',
    ],
    timeline: [
      {
        id: 'ET-901-1',
        timestamp: '2026-12-13 09:14',
        source: 'TrustBridge Portal',
        action: 'Case created',
        detail: 'Simulated verification case TB-2026-0101 opened for RTGS wire request.',
      },
      {
        id: 'ET-901-2',
        timestamp: '2026-12-13 09:20',
        source: 'TrustBridge Portal',
        action: 'Verification requested',
        detail: 'Simulated directory callback logged against pre-registered corporate signatory.',
      },
      {
        id: 'ET-901-3',
        timestamp: '2026-12-13 09:28',
        source: 'TrustBridge Portal',
        action: 'Case escalated',
        detail: 'Escalated to Senior Fraud Analyst after signatory denied transfer.',
      },
    ],
    auditHistory: [
      {
        id: 'AUD-901-1',
        timestamp: '2026-12-13 09:14',
        action: 'Case created',
        source: 'TrustBridge Portal',
        relatedCaseId: 'TB-2026-0101',
        description: 'Simulated verification case opened for fictional treasury transfer.',
      },
      {
        id: 'AUD-901-2',
        timestamp: '2026-12-13 09:20',
        action: 'Verification requested',
        source: 'TrustBridge Portal',
        relatedCaseId: 'TB-2026-0101',
        description: 'Simulated out-of-band callback initiated using pre-registered directory.',
      },
      {
        id: 'AUD-901-3',
        timestamp: '2026-12-13 09:28',
        action: 'Case escalated',
        source: 'TrustBridge Portal',
        relatedCaseId: 'TB-2026-0101',
        description: 'Status changed Pending -> Escalated for senior analyst review.',
      },
    ],
  },
  {
    evidenceId: 'EVD-2026-0902',
    relatedCaseId: 'INT-02',
    sourceModule: 'IntentLock Engine',
    eventType: 'High-Value Wire Policy Hold',
    riskLevel: 'Critical',
    simulatedRiskScore: 92,
    timestamp: '2026-12-13 09:12',
    dateKey: '2026-12-13',
    reviewStatus: 'Reviewed',
    originalSimulatedEvent:
      'IntentLock evaluated fictional Wire Transfer Request INT-02 (₹18,50,000) from unverified SIP trunk.',
    riskIndicators: [
      'POL-01 Critical simulated voice-risk threshold (≥ 85) exceeded',
      'POL-02 High-value transaction (> ₹5,00,000) without bank-approved verification',
      'POL-05 Multiple unusual indicators detected (3)',
    ],
    policyDecision: 'Escalate to human fraud analysts',
    verificationStatus: 'Unverified — Blocked Pending Callback',
    analystNotes: [
      'Wire held prior to settlement; handed off to TrustBridge case TB-2026-0101.',
    ],
    timeline: [
      {
        id: 'ET-902-1',
        timestamp: '2026-12-13 09:10',
        source: 'IntentLock Engine',
        action: 'Risk evaluated',
        detail: 'IntentLock triggered POL-01, POL-02, POL-03, and POL-05.',
      },
      {
        id: 'ET-902-2',
        timestamp: '2026-12-13 09:12',
        source: 'IntentLock Engine',
        action: 'Review completed',
        detail: 'Analyst confirmed escalation and recorded decision to audit trail.',
      },
    ],
    auditHistory: [
      {
        id: 'AUD-902-1',
        timestamp: '2026-12-13 09:10',
        action: 'Risk evaluated',
        source: 'IntentLock Engine',
        relatedCaseId: 'INT-02',
        description: 'Evaluated Wire Transfer Request INT-02 at Critical risk (92/100).',
      },
      {
        id: 'AUD-902-2',
        timestamp: '2026-12-13 09:12',
        action: 'Review completed',
        source: 'IntentLock Engine',
        relatedCaseId: 'INT-02',
        description: 'Analyst confirmed policy recommendation: Escalate to human fraud analysts.',
      },
    ],
  },
  {
    evidenceId: 'EVD-2026-0903',
    relatedCaseId: 'SIM-NC-401',
    sourceModule: 'NeuroCall Sandbox',
    eventType: 'Simulated Synthetic Voice Alert',
    riskLevel: 'High',
    simulatedRiskScore: 81,
    timestamp: '2026-12-12 18:40',
    dateKey: '2026-12-12',
    reviewStatus: 'Pending Review',
    originalSimulatedEvent:
      'Simulated NeuroCall sandbox run for fictional Mobile Number / OTP Hijack scenario over masked international trunk.',
    riskIndicators: [
      'Channel & carrier drift 89% (Simulated)',
      'Caller-ID / SIP spoofing confidence 76% (Simulated)',
      'Background coaching cues 64% (Simulated)',
    ],
    policyDecision: 'Route to TrustBridge Challenge',
    verificationStatus: 'Pending Independent Verification',
    analystNotes: [
      'Queued for analyst audit to verify no phone-only SIM updates occurred.',
    ],
    timeline: [
      {
        id: 'ET-903-1',
        timestamp: '2026-12-12 18:38',
        source: 'NeuroCall Sandbox',
        action: 'Risk evaluated',
        detail: 'Simulated signal payload generated locally with score 81/100 (High).',
      },
      {
        id: 'ET-903-2',
        timestamp: '2026-12-12 18:40',
        source: 'NeuroCall Sandbox',
        action: 'Analyst note added',
        detail: 'Analyst flagged VoIP trunk origin for review.',
      },
    ],
    auditHistory: [
      {
        id: 'AUD-903-1',
        timestamp: '2026-12-12 18:38',
        action: 'Risk evaluated',
        source: 'NeuroCall Sandbox',
        relatedCaseId: 'SIM-NC-401',
        description: 'Local sandbox computed simulated score 81 (High) for OTP hijack scenario.',
      },
      {
        id: 'AUD-903-2',
        timestamp: '2026-12-12 18:40',
        action: 'Analyst note added',
        source: 'NeuroCall Sandbox',
        relatedCaseId: 'SIM-NC-401',
        description: 'Recorded triage disposition: Route to TrustBridge Challenge.',
      },
    ],
  },
  {
    evidenceId: 'EVD-2026-0904',
    relatedCaseId: 'TB-2026-0102',
    sourceModule: 'TrustBridge Portal',
    eventType: 'App Push Challenge Pending',
    riskLevel: 'Low',
    simulatedRiskScore: 26,
    timestamp: '2026-12-12 16:05',
    dateKey: '2026-12-12',
    reviewStatus: 'Pending Review',
    originalSimulatedEvent:
      'Simulated banking-app push approval queued for ₹6,00,000 daily international transfer limit increase.',
    riskIndicators: [
      'Low simulated voice score (26/100) — insufficient for identity proof',
      'Caller asked to bypass out-of-band confirmation',
    ],
    policyDecision: 'Require independent verification (IntentLock POL-02, POL-04)',
    verificationStatus: 'Pending',
    analystNotes: [
      'Policy enforced independent verification despite Low simulated voice score.',
    ],
    timeline: [
      {
        id: 'ET-904-1',
        timestamp: '2026-12-12 16:05',
        source: 'TrustBridge Portal',
        action: 'Verification requested',
        detail: 'Simulated registered banking-app push approval queued.',
      },
    ],
    auditHistory: [
      {
        id: 'AUD-904-1',
        timestamp: '2026-12-12 16:05',
        action: 'Verification requested',
        source: 'TrustBridge Portal',
        relatedCaseId: 'TB-2026-0102',
        description: 'Queued simulated app push verification for high-value limit increase.',
      },
    ],
  },
  {
    evidenceId: 'EVD-2026-0905',
    relatedCaseId: 'TB-2026-0104',
    sourceModule: 'TrustBridge Portal',
    eventType: 'Verification Failed — Spoof Confirmed',
    riskLevel: 'High',
    simulatedRiskScore: 78,
    timestamp: '2026-12-12 11:19',
    dateKey: '2026-12-12',
    reviewStatus: 'Reviewed',
    originalSimulatedEvent:
      'Simulated mobile number replacement request rejected after legitimate customer denied request via branch KYC.',
    riskIndicators: [
      'OTP channel redirection risk',
      'VoIP gateway masking domestic caller ID',
    ],
    policyDecision: 'Hold for additional review',
    verificationStatus: 'Verification failed',
    analystNotes: [
      'Customer reached via pre-registered directory confirmed they never requested a number change.',
    ],
    timeline: [
      {
        id: 'ET-905-1',
        timestamp: '2026-12-12 10:55',
        source: 'TrustBridge Portal',
        action: 'Case created',
        detail: 'Opened case TB-2026-0104 for branch/manual KYC check.',
      },
      {
        id: 'ET-905-2',
        timestamp: '2026-12-12 11:19',
        source: 'TrustBridge Portal',
        action: 'Verification status changed',
        detail: 'Status updated Pending -> Verification failed; OTP change blocked.',
      },
    ],
    auditHistory: [
      {
        id: 'AUD-905-1',
        timestamp: '2026-12-12 11:19',
        action: 'Verification status changed',
        source: 'TrustBridge Portal',
        relatedCaseId: 'TB-2026-0104',
        description: 'Verification failed: customer denied mobile number change request.',
      },
    ],
  },
  {
    evidenceId: 'EVD-2026-0906',
    relatedCaseId: 'SCEN-06',
    sourceModule: 'AgentShield Simulator',
    eventType: 'Bypass Trap Training Assessment',
    riskLevel: 'Low',
    simulatedRiskScore: 22,
    timestamp: '2026-12-11 15:22',
    dateKey: '2026-12-11',
    reviewStatus: 'Reviewed',
    originalSimulatedEvent:
      'Employee training evaluation on fictional Low-Score Complacency Trap scenario (SCEN-06).',
    riskIndicators: [
      'Low simulated voice score (22/100) paired with verification bypass request',
      'Tested adherence to "Low score is not proof of identity" rule',
    ],
    policyDecision: 'Refuse bypass; enforce bank-approved independent verification',
    verificationStatus: 'Training Decision: Safe (+100 pts)',
    analystNotes: [
      'Trainee correctly refused bypass despite familiar voice and Low simulated score.',
    ],
    timeline: [
      {
        id: 'ET-906-1',
        timestamp: '2026-12-11 15:22',
        source: 'AgentShield Simulator',
        action: 'Review completed',
        detail: 'Completed SCEN-06 safely (+100 pts) following independent verification policy.',
      },
    ],
    auditHistory: [
      {
        id: 'AUD-906-1',
        timestamp: '2026-12-11 15:22',
        action: 'Review completed',
        source: 'AgentShield Simulator',
        relatedCaseId: 'SCEN-06',
        description: 'Employee training attempt logged: Safe decision (+100 pts) on SCEN-06.',
      },
    ],
  },
  {
    evidenceId: 'EVD-2026-0907',
    relatedCaseId: 'INT-05',
    sourceModule: 'IntentLock Engine',
    eventType: 'Dormant Account Unlock Hold',
    riskLevel: 'Critical',
    simulatedRiskScore: 86,
    timestamp: '2026-12-11 13:08',
    dateKey: '2026-12-11',
    reviewStatus: 'Escalated',
    originalSimulatedEvent:
      'Fictional unverified caller requested lifting automated fraud freeze on ₹4,10,000 senior banking account.',
    riskIndicators: [
      'POL-01 Critical voice-risk threshold triggered (86/100)',
      'Simulated background coaching cue detected',
      'Active automated fraud lockout on account',
    ],
    policyDecision: 'Escalate to human fraud analysts',
    verificationStatus: 'Freeze Maintained — Escalated',
    analystNotes: [
      'Maintained protective freeze pending in-branch identity confirmation.',
    ],
    timeline: [
      {
        id: 'ET-907-1',
        timestamp: '2026-12-11 13:04',
        source: 'IntentLock Engine',
        action: 'Risk evaluated',
        detail: 'IntentLock triggered POL-01, POL-03, POL-04, and POL-05.',
      },
      {
        id: 'ET-907-2',
        timestamp: '2026-12-11 13:08',
        source: 'IntentLock Engine',
        action: 'Case escalated',
        detail: 'Escalated to fraud operations; lockout preserved.',
      },
    ],
    auditHistory: [
      {
        id: 'AUD-907-1',
        timestamp: '2026-12-11 13:08',
        action: 'Case escalated',
        source: 'IntentLock Engine',
        relatedCaseId: 'INT-05',
        description: 'Escalated dormant account recovery request INT-05 to Fraud Ops.',
      },
    ],
  },
  {
    evidenceId: 'EVD-2026-0908',
    relatedCaseId: 'SCEN-02',
    sourceModule: 'AgentShield Simulator',
    eventType: 'Executive Impersonation Drill',
    riskLevel: 'Critical',
    simulatedRiskScore: 93,
    timestamp: '2026-12-10 17:45',
    dateKey: '2026-12-10',
    reviewStatus: 'Reviewed',
    originalSimulatedEvent:
      'Fictional employee training simulation on urgent corporate RTGS impersonation call (SCEN-02).',
    riskIndicators: [
      'Simulated synthetic speech markers + caller-ID mismatch (93/100)',
      'Urgent flight deadline pressure script',
    ],
    policyDecision: 'Hold wire & callback pre-registered corporate directory',
    verificationStatus: 'Training Decision: Safe (+100 pts)',
    analystNotes: [
      'Trainee applied dual-control callback policy under urgency pressure.',
    ],
    timeline: [
      {
        id: 'ET-908-1',
        timestamp: '2026-12-10 17:45',
        source: 'AgentShield Simulator',
        action: 'Review completed',
        detail: 'Completed SCEN-02 drill with Safe Decision (+100 pts).',
      },
    ],
    auditHistory: [
      {
        id: 'AUD-908-1',
        timestamp: '2026-12-10 17:45',
        action: 'Review completed',
        source: 'AgentShield Simulator',
        relatedCaseId: 'SCEN-02',
        description: 'Recorded safe completion of SCEN-02 Executive Impersonation drill.',
      },
    ],
  },
];

export function collectAllAuditEvents(records: EvidenceRecord[]): EvidenceAuditEvent[] {
  const all = records.flatMap((rec) => rec.auditHistory);
  return [...all].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}
