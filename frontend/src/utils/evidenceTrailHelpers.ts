import type {
  AuditActionType,
  EvidenceAuditEvent,
  EvidenceFilterState,
  EvidenceRecord,
  EvidenceReviewStatus,
  IntentLockAuditEntry,
  SandboxInvestigationEntry,
  TrainingAttempt,
  TrustBridgeCase,
} from '../types';

export const DEFAULT_EVIDENCE_FILTERS: EvidenceFilterState = {
  searchQuery: '',
  caseIdQuery: '',
  riskLevel: 'All',
  sourceModule: 'All',
  reviewStatus: 'All',
  dateFrom: '',
  dateTo: '',
};

export function computeEvidenceStats(
  records: EvidenceRecord[],
  auditEvents: EvidenceAuditEvent[]
) {
  return {
    total: records.length,
    reviewed: records.filter((r) => r.reviewStatus === 'Reviewed').length,
    pending: records.filter((r) => r.reviewStatus === 'Pending Review').length,
    escalated: records.filter((r) => r.reviewStatus === 'Escalated').length,
    recentAuditCount: auditEvents.length,
  };
}

export function filterEvidenceRecords(
  records: EvidenceRecord[],
  filters: EvidenceFilterState
): EvidenceRecord[] {
  const q = filters.searchQuery.trim().toLowerCase();
  const caseQ = filters.caseIdQuery.trim().toLowerCase();

  return records.filter((rec) => {
    if (filters.riskLevel !== 'All' && rec.riskLevel !== filters.riskLevel) return false;
    if (filters.sourceModule !== 'All' && rec.sourceModule !== filters.sourceModule) return false;
    if (filters.reviewStatus !== 'All' && rec.reviewStatus !== filters.reviewStatus) return false;
    if (filters.dateFrom && rec.dateKey < filters.dateFrom) return false;
    if (filters.dateTo && rec.dateKey > filters.dateTo) return false;
    if (caseQ && !rec.relatedCaseId.toLowerCase().includes(caseQ)) return false;

    if (!q) return true;
    return (
      rec.evidenceId.toLowerCase().includes(q) ||
      rec.relatedCaseId.toLowerCase().includes(q) ||
      rec.sourceModule.toLowerCase().includes(q) ||
      rec.eventType.toLowerCase().includes(q) ||
      rec.originalSimulatedEvent.toLowerCase().includes(q) ||
      rec.policyDecision.toLowerCase().includes(q) ||
      rec.riskIndicators.some((ind) => ind.toLowerCase().includes(q))
    );
  });
}

function nowIsoTimestamp(): { timestamp: string; dateKey: string } {
  const now = new Date();
  const dateKey = now.toISOString().slice(0, 10);
  const time = now.toTimeString().slice(0, 5);
  return { timestamp: `${dateKey} ${time}`, dateKey };
}

export function updateEvidenceRecordReview(
  record: EvidenceRecord,
  nextStatus: EvidenceReviewStatus,
  noteText?: string
): EvidenceRecord {
  const { timestamp } = nowIsoTimestamp();
  const cleanNote = noteText?.trim() ?? '';

  const action: AuditActionType =
    nextStatus === 'Escalated'
      ? 'Case escalated'
      : nextStatus === 'Reviewed'
      ? 'Review completed'
      : 'Verification status changed';

  const statusDetail = `Review status updated from "${record.reviewStatus}" to "${nextStatus}".`;

  const nextTimeline = [
    ...record.timeline,
    {
      id: `ET-${Date.now()}`,
      timestamp,
      source: record.sourceModule,
      action,
      detail: cleanNote ? `${statusDetail} Note: ${cleanNote}` : statusDetail,
    },
  ];

  const nextAudit: EvidenceAuditEvent[] = [
    ...record.auditHistory,
    {
      id: `AUD-${Date.now()}`,
      timestamp,
      action,
      source: record.sourceModule,
      relatedCaseId: record.relatedCaseId,
      description: cleanNote ? `${statusDetail} Note: ${cleanNote}` : statusDetail,
    },
  ];

  if (cleanNote && action !== 'Review completed') {
    nextAudit.push({
      id: `AUD-${Date.now() + 1}`,
      timestamp,
      action: 'Analyst note added',
      source: record.sourceModule,
      relatedCaseId: record.relatedCaseId,
      description: cleanNote,
    });
  }

  return {
    ...record,
    reviewStatus: nextStatus,
    analystNotes: cleanNote ? [cleanNote, ...record.analystNotes] : record.analystNotes,
    timeline: nextTimeline,
    auditHistory: nextAudit,
  };
}

export function appendEvidenceNote(record: EvidenceRecord, noteText: string): EvidenceRecord {
  const cleanNote = noteText.trim();
  if (!cleanNote) return record;
  const { timestamp } = nowIsoTimestamp();

  return {
    ...record,
    analystNotes: [cleanNote, ...record.analystNotes],
    timeline: [
      ...record.timeline,
      {
        id: `ET-${Date.now()}`,
        timestamp,
        source: record.sourceModule,
        action: 'Analyst note added',
        detail: cleanNote,
      },
    ],
    auditHistory: [
      ...record.auditHistory,
      {
        id: `AUD-${Date.now()}`,
        timestamp,
        action: 'Analyst note added',
        source: record.sourceModule,
        relatedCaseId: record.relatedCaseId,
        description: cleanNote,
      },
    ],
  };
}

const SEED_INTENTLOCK_AUDIT_IDS = new Set([
  'IL-AUD-4092',
  'IL-AUD-4088',
  'IL-AUD-4081',
  'IL-AUD-4074',
]);

/**
 * Safely merge any locally saved records from TrustBridge, IntentLock, NeuroCall,
 * and AgentShield without duplicating baseline records or leaking PII.
 */
export function mergeLiveModuleEvidence(baseRecords: EvidenceRecord[]): EvidenceRecord[] {
  const workingRecords = baseRecords.map((rec) => ({ ...rec }));
  const indexByCaseAndModule = new Map<string, number>();
  workingRecords.forEach((rec, idx) => {
    indexByCaseAndModule.set(`${rec.sourceModule}::${rec.relatedCaseId}`, idx);
  });
  const additions: EvidenceRecord[] = [];
  const todayDate = new Date().toISOString().slice(0, 10);

  const safeParse = <T,>(key: string): T[] => {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as T[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  // TrustBridge local cases (sync updates onto matching records or append new ones)
  for (const tb of safeParse<TrustBridgeCase>('vaaniguard_trustbridge_cases_v1')) {
    const key = `TrustBridge Portal::${tb.caseId}`;
    const mappedStatus: EvidenceReviewStatus =
      tb.customerVerificationStatus === 'Escalated'
        ? 'Escalated'
        : tb.customerVerificationStatus === 'Pending'
        ? 'Pending Review'
        : 'Reviewed';
    const existingIdx = indexByCaseAndModule.get(key);
    if (existingIdx !== undefined) {
      const current = workingRecords[existingIdx];
      const mergedNotes = Array.from(
        new Set([...tb.notes.map((n) => n.text), ...current.analystNotes])
      );
      workingRecords[existingIdx] = {
        ...current,
        timestamp: tb.updatedAt,
        reviewStatus:
          current.reviewStatus === 'Pending Review' && mappedStatus !== 'Pending Review'
            ? mappedStatus
            : current.reviewStatus,
        verificationStatus: tb.customerVerificationStatus,
        policyDecision: tb.verificationMethod,
        analystNotes: mergedNotes,
      };
      continue;
    }
    indexByCaseAndModule.set(key, -1);
    const dateKey = tb.updatedAt.slice(0, 10) || todayDate;
    additions.push({
      evidenceId: `EVD-TB-${tb.caseId.slice(-4)}`,
      relatedCaseId: tb.caseId,
      sourceModule: 'TrustBridge Portal',
      eventType: `Verification: ${tb.verificationMethod}`,
      riskLevel: tb.riskLevel,
      simulatedRiskScore: tb.simulatedVoiceScore,
      timestamp: tb.updatedAt,
      dateKey,
      reviewStatus: mappedStatus,
      originalSimulatedEvent: `Simulated TrustBridge case for "${tb.requestedAction}" (${tb.relatedRequestRef}).`,
      riskIndicators: [tb.verificationReason],
      policyDecision: tb.verificationMethod,
      verificationStatus: tb.customerVerificationStatus,
      analystNotes: tb.notes.map((n) => n.text),
      timeline: tb.timeline.map((t) => ({
        id: t.id,
        timestamp: `${dateKey} ${t.timestamp}`,
        source: 'TrustBridge Portal',
        action:
          t.eventType === 'Case Created'
            ? 'Case created'
            : t.eventType === 'Status Updated'
            ? 'Verification status changed'
            : t.eventType === 'Note Added'
            ? 'Analyst note added'
            : 'Verification requested',
        detail: t.summary,
      })),
      auditHistory: [
        {
          id: `AUD-TB-${tb.caseId}`,
          timestamp: tb.updatedAt,
          action: 'Case created',
          source: 'TrustBridge Portal',
          relatedCaseId: tb.caseId,
          description: `Imported simulated TrustBridge case (${tb.customerVerificationStatus}).`,
        },
      ],
    });
  }

  // IntentLock local audit entries
  for (const il of safeParse<IntentLockAuditEntry>('vaaniguard_intentlock_audit_v1')) {
    const key = `IntentLock Engine::${il.id}`;
    if (indexByCaseAndModule.has(key) || SEED_INTENTLOCK_AUDIT_IDS.has(il.id)) continue;
    indexByCaseAndModule.set(key, -1);
    const fullTs = `${todayDate} ${il.timestamp}`;
    additions.push({
      evidenceId: `EVD-IL-${il.id.slice(-4)}`,
      relatedCaseId: il.id,
      sourceModule: 'IntentLock Engine',
      eventType: il.intentCategory,
      riskLevel:
        il.neuroCallRiskScore >= 85
          ? 'Critical'
          : il.neuroCallRiskScore >= 65
          ? 'High'
          : il.neuroCallRiskScore >= 35
          ? 'Medium'
          : 'Low',
      simulatedRiskScore: il.neuroCallRiskScore,
      timestamp: fullTs,
      dateKey: todayDate,
      reviewStatus:
        il.analystFinalDecision === 'Escalate to human fraud analysts'
          ? 'Escalated'
          : 'Reviewed',
      originalSimulatedEvent: `Simulated IntentLock evaluation for ${il.intentCategory} (${il.requestCode}).`,
      riskIndicators: il.triggeredRuleIds.map((r) => `Triggered policy rule ${r}`),
      policyDecision: il.analystFinalDecision,
      verificationStatus: il.isOverride ? 'Analyst Override Recorded' : 'Policy Confirmed',
      analystNotes: [il.analystNotes],
      timeline: [
        {
          id: `ET-${il.id}`,
          timestamp: fullTs,
          source: 'IntentLock Engine',
          action: 'Risk evaluated',
          detail: `Evaluated ${il.intentCategory} -> ${il.analystFinalDecision}.`,
        },
      ],
      auditHistory: [
        {
          id: `AUD-${il.id}`,
          timestamp: fullTs,
          action: 'Review completed',
          source: 'IntentLock Engine',
          relatedCaseId: il.id,
          description: il.analystNotes,
        },
      ],
    });
  }

  // NeuroCall local investigations
  for (const nc of safeParse<SandboxInvestigationEntry>(
    'vaaniguard_neurocall_investigations_v1'
  )) {
    const key = `NeuroCall Sandbox::${nc.id}`;
    if (indexByCaseAndModule.has(key)) continue;
    indexByCaseAndModule.set(key, -1);
    const fullTs = `${todayDate} ${nc.timestamp}`;
    additions.push({
      evidenceId: `EVD-NC-${nc.id.slice(-4)}`,
      relatedCaseId: nc.id,
      sourceModule: 'NeuroCall Sandbox',
      eventType: nc.presetLabel,
      riskLevel: nc.riskTier,
      simulatedRiskScore: nc.overallScore,
      timestamp: fullTs,
      dateKey: todayDate,
      reviewStatus:
        nc.disposition === 'Hold & Escalate to Fraud Ops' ? 'Escalated' : 'Reviewed',
      originalSimulatedEvent: `Simulated NeuroCall triage for ${nc.requestedAction}.`,
      riskIndicators: [`Composite simulated voice score ${nc.overallScore}/100`],
      policyDecision: nc.disposition,
      verificationStatus: 'Sandbox Triage Logged',
      analystNotes: [nc.analystNotes],
      timeline: [
        {
          id: `ET-${nc.id}`,
          timestamp: fullTs,
          source: 'NeuroCall Sandbox',
          action: 'Risk evaluated',
          detail: `NeuroCall triage disposition: ${nc.disposition}`,
        },
      ],
      auditHistory: [
        {
          id: `AUD-${nc.id}`,
          timestamp: fullTs,
          action: 'Risk evaluated',
          source: 'NeuroCall Sandbox',
          relatedCaseId: nc.id,
          description: nc.analystNotes,
        },
      ],
    });
  }

  // AgentShield training attempts
  for (const ag of safeParse<TrainingAttempt>('vaaniguard_agentshield_attempts_v1')) {
    const key = `AgentShield Simulator::${ag.id}`;
    if (indexByCaseAndModule.has(key)) continue;
    indexByCaseAndModule.set(key, -1);
    const fullTs = `${todayDate} ${ag.attemptedAt}`;
    additions.push({
      evidenceId: `EVD-AG-${ag.id.slice(-4)}`,
      relatedCaseId: ag.scenarioCode,
      sourceModule: 'AgentShield Simulator',
      eventType: `${ag.difficulty} Training Drill`,
      riskLevel: ag.riskLevel,
      simulatedRiskScore: ag.pointsEarned,
      timestamp: fullTs,
      dateKey: todayDate,
      reviewStatus: 'Reviewed',
      originalSimulatedEvent: `Fictional employee training drill: ${ag.scenarioTitle}.`,
      riskIndicators: [`Training scenario difficulty: ${ag.difficulty}`],
      policyDecision: ag.selectedOptionLabel,
      verificationStatus: ag.isSafe ? 'Safe Decision (+100 pts)' : 'Unsafe Decision (0 pts)',
      analystNotes: [],
      timeline: [
        {
          id: `ET-${ag.id}`,
          timestamp: fullTs,
          source: 'AgentShield Simulator',
          action: 'Review completed',
          detail: `${ag.scenarioCode}: ${ag.isSafe ? 'Safe' : 'Unsafe'} decision recorded.`,
        },
      ],
      auditHistory: [
        {
          id: `AUD-${ag.id}`,
          timestamp: fullTs,
          action: 'Review completed',
          source: 'AgentShield Simulator',
          relatedCaseId: ag.scenarioCode,
          description: `AgentShield attempt on ${ag.scenarioTitle} (${ag.pointsEarned} pts).`,
        },
      ],
    });
  }

  return [...additions, ...workingRecords];
}

export function buildEvidenceExportJson(records: EvidenceRecord[]): string {
  const payload = {
    simulated_data_notice:
      'SIMULATED FICTIONAL DEMO DATA ONLY — NOT REAL BANKING EVIDENCE. CONTAINS NO SECRETS, CREDENTIALS, OR CUSTOMER PII.',
    is_simulated: true,
    exported_at_utc: new Date().toISOString(),
    record_count: records.length,
    records: records.map((rec) => ({
      is_simulated: true,
      evidence_id: rec.evidenceId,
      related_case_id: rec.relatedCaseId,
      source_module: rec.sourceModule,
      event_type: rec.eventType,
      risk_level: rec.riskLevel,
      simulated_risk_score: rec.simulatedRiskScore,
      timestamp: rec.timestamp,
      review_status: rec.reviewStatus,
      original_simulated_event: rec.originalSimulatedEvent,
      risk_indicators: rec.riskIndicators,
      policy_decision: rec.policyDecision,
      verification_status: rec.verificationStatus,
      analyst_notes: rec.analystNotes,
      audit_history: rec.auditHistory,
    })),
  };
  return JSON.stringify(payload, null, 2);
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildEvidenceExportCsv(records: EvidenceRecord[]): string {
  const headers = [
    'data_classification',
    'evidence_id',
    'related_case_id',
    'source_module',
    'event_type',
    'risk_level',
    'simulated_risk_score',
    'timestamp',
    'review_status',
    'policy_decision',
    'verification_status',
    'risk_indicators',
    'analyst_notes',
  ];

  const rows = records.map((rec) => [
    'SIMULATED_DEMO_DATA_NOT_REAL_EVIDENCE',
    rec.evidenceId,
    rec.relatedCaseId,
    rec.sourceModule,
    rec.eventType,
    rec.riskLevel,
    rec.simulatedRiskScore,
    rec.timestamp,
    rec.reviewStatus,
    rec.policyDecision,
    rec.verificationStatus,
    rec.riskIndicators.join(' | '),
    rec.analystNotes.join(' | '),
  ]);

  return [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n');
}
