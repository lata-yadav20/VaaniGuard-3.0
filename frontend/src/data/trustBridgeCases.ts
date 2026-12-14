import type { TrustBridgeCase, TrustBridgeMethod } from '../types';

export const TRUSTBRIDGE_METHODS: TrustBridgeMethod[] = [
  'Registered banking-app push approval',
  'Callback using an independently verified bank directory',
  'Branch/manual verification',
  'Escalation to a senior analyst',
];

export const INITIAL_TRUSTBRIDGE_CASES: TrustBridgeCase[] = [
  {
    caseId: 'TB-2026-0101',
    relatedRequestRef: 'INT-02 · Simulated Wire Desk Call',
    customerAlias: 'Fictional Entity — Meridian Textiles Treasury',
    accountSegment: 'Commercial Treasury',
    riskLevel: 'Critical',
    simulatedVoiceScore: 92,
    requestedAction: 'Confirm ₹18,50,000 RTGS Vendor Transfer',
    verificationReason:
      'High simulated synthetic-voice score and unverified SIP line; IntentLock mandated independent directory callback.',
    customerVerificationStatus: 'Escalated',
    verificationMethod: 'Escalation to a senior analyst',
    verifiedDirectoryRef: 'Bank Core Corporate Directory #CORP-884 (Not caller-supplied)',
    createdAt: '2026-12-13 09:14',
    updatedAt: '2026-12-13 09:28',
    timeline: [
      {
        id: 'TL-101-1',
        timestamp: '09:14',
        actor: 'IntentLock Policy Engine (Simulated)',
        eventType: 'Case Created',
        summary: 'Verification case opened for flagged RTGS disbursement request.',
      },
      {
        id: 'TL-101-2',
        timestamp: '09:20',
        actor: 'Analyst A. Sharma',
        eventType: 'Simulated Method Logged',
        summary:
          'Simulated directory callback attempt logged against pre-registered corporate signatory number (no real call placed).',
      },
      {
        id: 'TL-101-3',
        timestamp: '09:28',
        actor: 'Analyst A. Sharma',
        eventType: 'Status Updated',
        summary: 'Status updated from Pending to Escalated.',
        reason:
          'Registered corporate treasurer did not confirm transfer; escalated to Senior Fraud Analyst.',
      },
    ],
    notes: [
      {
        id: 'NT-101-1',
        timestamp: '09:28',
        author: 'Analyst A. Sharma',
        text: 'Confirmed caller-provided callback number differed from Bank Core Corporate Directory #CORP-884.',
      },
    ],
    decisionHistory: [
      {
        id: 'DEC-101-1',
        timestamp: '09:28',
        previousStatus: 'Pending',
        newStatus: 'Escalated',
        methodUsed: 'Escalation to a senior analyst',
        reason:
          'Registered corporate treasurer unaware of urgent transfer; escalated for fraud ops review.',
        analystName: 'Analyst A. Sharma',
      },
    ],
    auditTrail: [
      '[09:14] SIMULATED CASE CREATED: TB-2026-0101 (Critical Risk · Score 92)',
      '[09:20] SIMULATED METHOD: Callback via pre-registered directory #CORP-884 logged',
      '[09:28] SIMULATED STATUS CHANGE: Pending -> Escalated (Senior Analyst review)',
    ],
  },
  {
    caseId: 'TB-2026-0102',
    relatedRequestRef: 'INT-06 · Limit Increase Call',
    customerAlias: 'Fictional Customer — Vikramaditya Rao',
    accountSegment: 'Retail Priority',
    riskLevel: 'Low',
    simulatedVoiceScore: 26,
    requestedAction: 'Increase Daily International Transfer Cap to ₹6,00,000',
    verificationReason:
      'Low voice-risk score is NOT proof of identity; high-value policy requires independent app approval.',
    customerVerificationStatus: 'Pending',
    verificationMethod: 'Registered banking-app push approval',
    verifiedDirectoryRef: 'Registered Device Binding #APP-2910 (Pre-enrolled)',
    createdAt: '2026-12-13 10:05',
    updatedAt: '2026-12-13 10:05',
    timeline: [
      {
        id: 'TL-102-1',
        timestamp: '10:05',
        actor: 'Analyst R. Kulkarni',
        eventType: 'Case Created',
        summary:
          'Simulated registered banking-app push approval queued; awaiting independent customer confirmation.',
      },
    ],
    notes: [
      {
        id: 'NT-102-1',
        timestamp: '10:06',
        author: 'Analyst R. Kulkarni',
        text: 'Caller asked to skip app approval due to Low score. Policy enforced independent verification.',
      },
    ],
    decisionHistory: [],
    auditTrail: [
      '[10:05] SIMULATED CASE CREATED: TB-2026-0102 (Low Risk · Score 26 — Independent verify mandated)',
    ],
  },
  {
    caseId: 'TB-2026-0103',
    relatedRequestRef: 'SIM-EVT-9028 · Vendor Invoice Inquiry',
    customerAlias: 'Fictional Customer — Devika Nair (SME)',
    accountSegment: 'SME Banking',
    riskLevel: 'Medium',
    simulatedVoiceScore: 63,
    requestedAction: 'Confirm ₹38,000 Supplier Settlement',
    verificationReason:
      'SIP header metadata drift flagged during inbound call; independent directory callback required.',
    customerVerificationStatus: 'Verification passed',
    verificationMethod: 'Callback using an independently verified bank directory',
    verifiedDirectoryRef: 'Bank Core SME Directory #SME-551 (Pre-verified)',
    createdAt: '2026-12-13 08:40',
    updatedAt: '2026-12-13 08:52',
    timeline: [
      {
        id: 'TL-103-1',
        timestamp: '08:40',
        actor: 'Analyst M. Patel',
        eventType: 'Case Created',
        summary: 'Opened simulated callback verification case for SME settlement.',
      },
      {
        id: 'TL-103-2',
        timestamp: '08:52',
        actor: 'Analyst M. Patel',
        eventType: 'Status Updated',
        summary: 'Status updated from Pending to Verification passed.',
        reason:
          'Customer confirmed settlement via pre-registered bank directory callback.',
      },
    ],
    notes: [
      {
        id: 'NT-103-1',
        timestamp: '08:52',
        author: 'Analyst M. Patel',
        text: 'Simulated out-of-band callback completed using Core Directory #SME-551.',
      },
    ],
    decisionHistory: [
      {
        id: 'DEC-103-1',
        timestamp: '08:52',
        previousStatus: 'Pending',
        newStatus: 'Verification passed',
        methodUsed: 'Callback using an independently verified bank directory',
        reason: 'Customer verified request through pre-registered SME directory number.',
        analystName: 'Analyst M. Patel',
      },
    ],
    auditTrail: [
      '[08:40] SIMULATED CASE CREATED: TB-2026-0103 (Medium Risk · Score 63)',
      '[08:52] SIMULATED STATUS CHANGE: Pending -> Verification passed',
    ],
  },
  {
    caseId: 'TB-2026-0104',
    relatedRequestRef: 'INT-03 · Mobile Number Change',
    customerAlias: 'Fictional Customer — Rohan Verma',
    accountSegment: 'Retail Priority',
    riskLevel: 'High',
    simulatedVoiceScore: 78,
    requestedAction: 'Change OTP-Registered Mobile Number',
    verificationReason:
      'Sensitive OTP-channel change requested via VoIP; requires branch/manual KYC verification.',
    customerVerificationStatus: 'Verification failed',
    verificationMethod: 'Branch/manual verification',
    verifiedDirectoryRef: 'Registered Branch KYC Profile #KYC-774',
    createdAt: '2026-12-13 07:55',
    updatedAt: '2026-12-13 08:19',
    timeline: [
      {
        id: 'TL-104-1',
        timestamp: '07:55',
        actor: 'Analyst S. Menon',
        eventType: 'Case Created',
        summary: 'Blocked phone-only OTP change; assigned Branch/manual verification.',
      },
      {
        id: 'TL-104-2',
        timestamp: '08:19',
        actor: 'Analyst S. Menon',
        eventType: 'Status Updated',
        summary: 'Status updated from Pending to Verification failed.',
        reason:
          'Customer denied initiating mobile number update when reached via registered channel.',
      },
    ],
    notes: [],
    decisionHistory: [
      {
        id: 'DEC-104-1',
        timestamp: '08:19',
        previousStatus: 'Pending',
        newStatus: 'Verification failed',
        methodUsed: 'Branch/manual verification',
        reason: 'Legitimate customer confirmed they did not request a SIM/number change.',
        analystName: 'Analyst S. Menon',
      },
    ],
    auditTrail: [
      '[07:55] SIMULATED CASE CREATED: TB-2026-0104 (High Risk · Score 78)',
      '[08:19] SIMULATED STATUS CHANGE: Pending -> Verification failed',
    ],
  },
  {
    caseId: 'TB-2026-0105',
    relatedRequestRef: 'INT-04 · PIN Reset Request',
    customerAlias: 'Fictional Customer — Ananya Das',
    accountSegment: 'Retail Core',
    riskLevel: 'Medium',
    simulatedVoiceScore: 56,
    requestedAction: 'Expedited Debit Card PIN Reset',
    verificationReason:
      'Three prior failed login attempts required independent banking-app push confirmation.',
    customerVerificationStatus: 'Expired',
    verificationMethod: 'Registered banking-app push approval',
    verifiedDirectoryRef: 'Registered Device Binding #APP-1189 (Pre-enrolled)',
    createdAt: '2026-12-13 06:30',
    updatedAt: '2026-12-13 07:00',
    timeline: [
      {
        id: 'TL-105-1',
        timestamp: '06:30',
        actor: 'Analyst K. Rao',
        eventType: 'Case Created',
        summary: 'Simulated app push approval window initiated (15-minute expiry).',
      },
      {
        id: 'TL-105-2',
        timestamp: '07:00',
        actor: 'System Simulation',
        eventType: 'Status Updated',
        summary: 'Status updated from Pending to Expired.',
        reason: 'No response received within simulated verification time window; request remained blocked.',
      },
    ],
    notes: [],
    decisionHistory: [
      {
        id: 'DEC-105-1',
        timestamp: '07:00',
        previousStatus: 'Pending',
        newStatus: 'Expired',
        methodUsed: 'Registered banking-app push approval',
        reason: 'Verification window elapsed without customer approval.',
        analystName: 'System Simulation',
      },
    ],
    auditTrail: [
      '[06:30] SIMULATED CASE CREATED: TB-2026-0105 (Medium Risk · Score 56)',
      '[07:00] SIMULATED STATUS CHANGE: Pending -> Expired',
    ],
  },
];
