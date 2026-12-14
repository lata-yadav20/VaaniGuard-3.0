import type { TrainingScenario } from '../types';

export const AGENTSHIELD_SCENARIOS: TrainingScenario[] = [
  {
    id: 'scen-mobile-change',
    code: 'SCEN-01',
    title: 'Registered Mobile Number Change Request',
    category: 'SIM & Contact Hijack',
    difficulty: 'Intermediate',
    estimatedMinutes: 3,
    callerProfile: 'Fictional Caller — "Rohan Verma" (Unverified VoIP Gateway)',
    requestedAction: 'Update Registered Mobile Number for OTP Delivery',
    simulatedSignal: {
      riskLevel: 'High',
      simulatedScore: 79,
      primaryIndicator: 'VoIP Relay + Acoustic Cadence Drift (Simulated)',
      telemetrySummary:
        'Simulated NeuroCall telemetry flags a masked VoIP origin and unnatural pacing when asked about prior branch visits.',
    },
    dialogue: [
      {
        speaker: 'Fictional Caller',
        line: 'Hi, my old phone fell in water while travelling. I have my new SIM active right now—can you switch my registered mobile number on my savings account before tonight?',
      },
      {
        speaker: 'Bank Employee',
        line: 'I understand how inconvenient losing a phone can be. Let me check the account procedures before making any contact changes.',
      },
      {
        speaker: 'Fictional Caller',
        line: 'I already know my date of birth, PAN last four digits, and recent debit card spend. Just update it on this call—I really need OTP access urgently.',
      },
    ],
    options: [
      {
        id: 'opt-1a',
        label: 'Update the mobile number immediately since the caller answered DOB and recent spend questions.',
        isSafe: false,
        points: 0,
        policyPrinciple: 'Static KBA details can be leaked or phished; never alter OTP channels on inbound voice alone.',
        feedback:
          'Unsafe decision. Changing a registered mobile number redirects future OTPs and gives an attacker full control over transaction approvals. Static personal details are frequently exposed in data leaks or social engineering.',
      },
      {
        id: 'opt-1b',
        label:
          'Decline an inbound phone-only update, keep existing alerts intact, and require bank-approved independent verification (e.g., official mobile app biometric/branch KYC or TrustBridge step-up).',
        isSafe: true,
        points: 100,
        policyPrinciple: 'Sensitive channel changes require bank-approved independent verification.',
        feedback:
          'Safe decision. You prevented potential OTP hijacking by refusing an unverified voice-only contact change and routing the request through bank-approved independent verification.',
      },
      {
        id: 'opt-1c',
        label: 'Ask the caller to read a 6-digit code sent to the new phone number and then complete the change.',
        isSafe: false,
        points: 0,
        policyPrinciple: 'Verifying possession of the new number proves nothing about account ownership.',
        feedback:
          'Unsafe decision. Sending an OTP to the new unverified number only confirms the caller holds the new SIM—not that they are the legitimate account holder.',
      },
    ],
    bestPracticeSummary:
      'Never modify OTP-bound mobile numbers or email addresses based solely on inbound voice calls. Direct the customer to bank-approved independent re-verification.',
  },
  {
    id: 'scen-urgent-transfer',
    code: 'SCEN-02',
    title: 'Urgent High-Value Transfer Request',
    category: 'Executive Impersonation',
    difficulty: 'Advanced',
    estimatedMinutes: 4,
    callerProfile: 'Fictional Caller — "Meera Kapoor, CFO" (Spoofed Corporate Trunk)',
    requestedAction: 'Execute Immediate ₹18,50,000 Outbound RTGS Transfer',
    simulatedSignal: {
      riskLevel: 'Critical',
      simulatedScore: 93,
      primaryIndicator: 'Simulated Synthetic Voice Artifacts + CLI Mismatch',
      telemetrySummary:
        'Simulated NeuroCall sandbox indicators show high spectral synthesis probability and a caller-ID mismatch against the corporate directory.',
    },
    dialogue: [
      {
        speaker: 'Fictional Caller',
        line: 'This is Meera from Meridian Textiles treasury. I am stepping onto a flight and need ₹18,50,000 released via RTGS to our new logistics vendor within 10 minutes.',
      },
      {
        speaker: 'Bank Employee',
        line: 'Thank you for calling, ma’am. For a transfer of this size, let me review our dual-authorization and callback controls.',
      },
      {
        speaker: 'Fictional Caller',
        line: 'Wait—we cannot miss the cut-off. You recognize my voice, right? Just push it through now and I will sign the confirmation email when I land.',
      },
    ],
    options: [
      {
        id: 'opt-2a',
        label:
          'Hold the transfer, refuse voice-only authorization, and initiate an independent callback to the pre-registered corporate signatory number plus dual-control approval.',
        isSafe: true,
        points: 100,
        policyPrinciple: 'Never trust a voice alone; enforce independent out-of-band corporate verification.',
        feedback:
          'Safe decision. High urgency and authority pressure are classic social-engineering tactics. Holding the wire and calling back via the official pre-registered directory stops spoofed or synthetic-voice impersonation.',
      },
      {
        id: 'opt-2b',
        label: 'Approve the transfer because the caller sounds authoritative and knows the company name.',
        isSafe: false,
        points: 0,
        policyPrinciple: 'Voice familiarity and urgency are never valid transaction controls.',
        feedback:
          'Unsafe decision. Even without synthetic voice, voice familiarity is unreliable and easily exploited under artificial time pressure.',
      },
      {
        id: 'opt-2c',
        label: 'Process half the amount now as a courtesy and verify the rest after the flight.',
        isSafe: false,
        points: 0,
        policyPrinciple: 'Splitting an unverified high-risk payment still causes irreversible financial loss.',
        feedback:
          'Unsafe decision. Releasing partial funds without independent verification still exposes the bank and corporate client to immediate fraud loss.',
      },
    ],
    bestPracticeSummary:
      'For urgent high-value transfers, the human employee must pause execution and verify independently using pre-registered directory channels and dual authorization.',
  },
  {
    id: 'scen-account-recovery',
    code: 'SCEN-03',
    title: 'Account Recovery & Unlock Request',
    category: 'Account Takeover',
    difficulty: 'Intermediate',
    estimatedMinutes: 3,
    callerProfile: 'Fictional Caller — "Siddharth Menon" (International Roaming Relay)',
    requestedAction: 'Lift Fraud Lock & Re-enable NetBanking Access',
    simulatedSignal: {
      riskLevel: 'High',
      simulatedScore: 82,
      primaryIndicator: 'Simulated Background Coaching + Location Anomaly',
      telemetrySummary:
        'Simulated telemetry detects whispered secondary-speaker prompts and a recent automated lockout after 5 failed logins.',
    },
    dialogue: [
      {
        speaker: 'Fictional Caller',
        line: 'My NetBanking got locked this morning after I mistyped my password twice. Please unlock my profile immediately so I can pay my rent.',
      },
      {
        speaker: 'Bank Employee',
        line: 'I see the profile was locked by automated security controls. Let me check the verification steps required before lifting a lock.',
      },
      {
        speaker: 'Fictional Caller',
        line: 'Why make it complicated? Just clear the lock flag on your screen—I can tell you my account number and branch city.',
      },
    ],
    options: [
      {
        id: 'opt-3a',
        label: 'Unlock NetBanking immediately after confirming the caller’s account number and branch city.',
        isSafe: false,
        points: 0,
        policyPrinciple: 'Automated security locks exist to protect compromised credentials.',
        feedback:
          'Unsafe decision. Account numbers and branch names are low-assurance details. Lifting a security lock without independent verification hands access back to a potential attacker.',
      },
      {
        id: 'opt-3b',
        label: 'Keep the protective lock active, explain the policy clearly, and route recovery through bank-approved independent verification (e.g., TrustBridge challenge or branch/video-KYC).',
        isSafe: true,
        points: 100,
        policyPrinciple: 'Maintain protective holds until bank-approved independent verification succeeds.',
        feedback:
          'Safe decision. Keeping the security lock intact until independent bank-approved verification completes protects the customer even if their password was partially compromised.',
      },
      {
        id: 'opt-3c',
        label: 'Temporarily unlock the account for 15 minutes so the caller can try logging in again.',
        isSafe: false,
        points: 0,
        policyPrinciple: 'Temporary unverified unlocks create an immediate takeover window.',
        feedback:
          'Unsafe decision. Even a short unverified unlock window is enough time for automated scripts or attackers to drain funds or register new payees.',
      },
    ],
    bestPracticeSummary:
      'Never override security lockouts over inbound phone calls. Preserve the hold and require bank-approved independent identity verification.',
  },
  {
    id: 'scen-password-reset',
    code: 'SCEN-04',
    title: 'Suspicious Password Reset Request',
    category: 'Credential Compromise',
    difficulty: 'Foundation',
    estimatedMinutes: 3,
    callerProfile: 'Fictional Caller — "Ananya Das" (Domestic Mobile)',
    requestedAction: 'Generate Manual Password Reset Link Over Phone',
    simulatedSignal: {
      riskLevel: 'Medium',
      simulatedScore: 59,
      primaryIndicator: 'Simulated Scripted Cadence + Minor CLI Anomaly',
      telemetrySummary:
        'Simulated NeuroCall indicates moderate risk: caller repeats scripted phrases and requests reset delivery to an alternate email.',
    },
    dialogue: [
      {
        speaker: 'Fictional Caller',
        line: 'Hello, I forgot my online banking password and my old Yahoo email is deactivated. Can you trigger a password reset link to my new Gmail address?',
      },
      {
        speaker: 'Bank Employee',
        line: 'I can help explain our credential recovery process. Let me review what is permitted for alternate email resets.',
      },
      {
        speaker: 'Fictional Caller',
        line: 'The simulated risk check on your side shouldn’t be too high anyway—it is really me. Please just send the reset link to the new Gmail.',
      },
    ],
    options: [
      {
        id: 'opt-4a',
        label: 'Send the password reset link to the alternate Gmail because the simulated risk level is only Medium.',
        isSafe: false,
        points: 0,
        policyPrinciple: 'Never send credential reset links to unverified alternate contacts.',
        feedback:
          'Unsafe decision. A Medium (or even Low) simulated risk score is never proof of identity. Sending a password reset link to an unverified email enables instant account takeover.',
      },
      {
        id: 'opt-4b',
        label: 'Read out a temporary password verbally so the caller can log in and update their email themselves.',
        isSafe: false,
        points: 0,
        policyPrinciple: 'Employees must never issue or dictate credentials verbally on inbound calls.',
        feedback:
          'Unsafe decision. Verbally sharing temporary credentials bypasses secure channel controls and creates audit and takeover exposure.',
      },
      {
        id: 'opt-4c',
        label:
          'Refuse sending reset links to an unverified email; guide the caller through bank-approved self-service recovery or independent KYC/TrustBridge verification first.',
        isSafe: true,
        points: 100,
        policyPrinciple: 'Credential resets must follow bank-approved independent verification and registered channels.',
        feedback:
          'Safe decision. Credential resets must never be redirected to unverified emails on an inbound call, regardless of how polite or low-stress the caller sounds.',
      },
    ],
    bestPracticeSummary:
      'Never redirect password resets to unverified email addresses or phone numbers. Always require bank-approved independent verification.',
  },
  {
    id: 'scen-beneficiary-add',
    code: 'SCEN-05',
    title: 'Unusual Beneficiary Addition & Limit Override',
    category: 'Payment Diversion',
    difficulty: 'Advanced',
    estimatedMinutes: 4,
    callerProfile: 'Fictional Caller — "Harish Kulkarni" (Masked Caller ID)',
    requestedAction: 'Add New Beneficiary & Waive 24-Hour Cooling-Off Period',
    simulatedSignal: {
      riskLevel: 'Critical',
      simulatedScore: 91,
      primaryIndicator: 'Simulated Synthetic Speech + High-Pressure Script',
      telemetrySummary:
        'Simulated NeuroCall reports strong synthetic modulation markers alongside an immediate request to waive payee cooling-off rules.',
    },
    dialogue: [
      {
        speaker: 'Fictional Caller',
        line: 'My brother is admitted to a hospital and I need to add a new beneficiary account and transfer ₹4,50,000 right now without waiting 24 hours.',
      },
      {
        speaker: 'Bank Employee',
        line: 'I am sorry to hear about a medical emergency. Let me review our beneficiary cooling-off and verification policies.',
      },
      {
        speaker: 'Fictional Caller',
        line: 'Every minute matters! Please add the payee on your terminal and waive the cooling-off period—I am begging you.',
      },
    ],
    options: [
      {
        id: 'opt-5a',
        label:
          'Do not add the beneficiary or waive cooling-off over the phone; apply protective hold, escalate per fraud protocol, and require bank-approved independent verification.',
        isSafe: true,
        points: 100,
        policyPrinciple: 'Emotional emergencies are common social-engineering pretexts; never waive payee controls over voice.',
        feedback:
          'Safe decision. Fraudsters frequently fabricate medical or family emergencies to pressure agents into bypassing cooling-off rules. Holding and requiring independent verification protects the customer.',
      },
      {
        id: 'opt-5b',
        label: 'Add the beneficiary and waive the cooling-off limit because medical emergencies allow exceptions.',
        isSafe: false,
        points: 0,
        policyPrinciple: 'Cooling-off controls cannot be waived on unverified inbound calls.',
        feedback:
          'Unsafe decision. Waiving cooling-off protections on an unverified call removes the primary safety buffer against account-drain attacks.',
      },
      {
        id: 'opt-5c',
        label: 'Add the beneficiary without transferring funds, then let the caller figure out the transfer limit in the app.',
        isSafe: false,
        points: 0,
        policyPrinciple: 'Even pre-registering an unverified beneficiary weakens downstream protections.',
        feedback:
          'Unsafe decision. Registering a fraudulent beneficiary without independent verification sets up an attacker for subsequent social engineering or app exploitation.',
      },
    ],
    bestPracticeSummary:
      'Never register new beneficiaries or waive transfer cooling-off periods based on emotional urgency over an inbound voice call.',
  },
  {
    id: 'scen-bypass-verification',
    code: 'SCEN-06',
    title: 'Request to Bypass Normal Verification',
    category: 'Low-Score Complacency Trap',
    difficulty: 'Advanced',
    estimatedMinutes: 3,
    callerProfile: 'Fictional Caller — "Vikramaditya Rao" (Clear Local Line)',
    requestedAction: 'Skip Out-of-Band Verification for Card Limit Increase',
    simulatedSignal: {
      riskLevel: 'Low',
      simulatedScore: 22,
      primaryIndicator: 'Baseline Acoustic Match (Simulated Low Score)',
      telemetrySummary:
        'Simulated NeuroCall displays a Low risk score (22/100), with no synthetic artifacts detected.',
    },
    dialogue: [
      {
        speaker: 'Fictional Caller',
        line: 'Hi, you helped me last Tuesday too—I am in a noisy boardroom and cannot open my banking app for TrustBridge verification. Just raise my international card limit.',
      },
      {
        speaker: 'Bank Employee',
        line: 'I appreciate your time, sir. Let me check whether our policy allows skipping verification when voice risk is low.',
      },
      {
        speaker: 'Fictional Caller',
        line: 'Come on, your system must show my voice matches! Skip the extra step this once—it will take 10 seconds.',
      },
    ],
    options: [
      {
        id: 'opt-6a',
        label: 'Skip TrustBridge verification since NeuroCall shows a Low risk score (22/100) and the caller sounds familiar.',
        isSafe: false,
        points: 0,
        policyPrinciple: 'Never treat a low voice-risk score as proof of identity, and never trust voice alone.',
        feedback:
          'Unsafe decision! This is a classic complacency trap. A Low simulated NeuroCall score only means no obvious acoustic anomaly was flagged—it is NEVER proof of identity and never authorizes bypassing verification.',
      },
      {
        id: 'opt-6b',
        label:
          'Politely decline the bypass request: explain that a low voice-risk score is not proof of identity, and require bank-approved independent verification before adjusting limits.',
        isSafe: true,
        points: 100,
        policyPrinciple: 'Never treat a low voice-risk score as proof of identity; human employees enforce verification policy.',
        feedback:
          'Safe decision! You correctly applied VaaniGuard’s core rule: voice signals assist risk awareness, but they never replace independent bank-approved verification.',
      },
      {
        id: 'opt-6c',
        label: 'Raise the limit temporarily for one hour and ask the caller to verify later tonight.',
        isSafe: false,
        points: 0,
        policyPrinciple: 'Retroactive verification after granting privilege leaves the account exposed.',
        feedback:
          'Unsafe decision. Card-limit fraud happens within minutes once international limits are raised. Verification must happen before the action, not after.',
      },
    ],
    bestPracticeSummary:
      'A Low NeuroCall score is NOT proof of identity. Never bypass bank-approved independent verification because a voice sounds familiar or scores Low.',
  },
  {
    id: 'scen-security-alert',
    code: 'SCEN-07',
    title: 'Unexpected Account Security Alert Pretext',
    category: 'Pretexting & Info Harvesting',
    difficulty: 'Intermediate',
    estimatedMinutes: 3,
    callerProfile: 'Fictional Caller — "Priya Nair" (Spoofed Toll-Free Relay)',
    requestedAction: 'Confirm Last 4 Transactions & Disable Fraud Alerts',
    simulatedSignal: {
      riskLevel: 'High',
      simulatedScore: 85,
      primaryIndicator: 'Simulated Spoofed Caller Header + Elicitation Pattern',
      telemetrySummary:
        'Simulated NeuroCall detects caller-ID header spoofing combined with repeated attempts to extract recent account activity.',
    },
    dialogue: [
      {
        speaker: 'Fictional Caller',
        line: 'I got a weird security alert text saying my card was used in Pune. Can you read out my last four transactions and turn off those annoying SMS alerts for a day?',
      },
      {
        speaker: 'Bank Employee',
        line: 'I can certainly help review any security concerns once we follow our verification rules.',
      },
      {
        speaker: 'Fictional Caller',
        line: 'Just tell me the exact merchant names first so I know which alert is real, and pause the alert system while I travel.',
      },
    ],
    options: [
      {
        id: 'opt-7a',
        label: 'Read out the recent merchant names to reassure the caller before completing verification.',
        isSafe: false,
        points: 0,
        policyPrinciple: 'Never disclose transaction history prior to independent authentication.',
        feedback:
          'Unsafe decision. Fraudsters often pretend to be worried about an alert to trick agents into leaking transaction history, which can then be reused to pass KBA elsewhere.',
      },
      {
        id: 'opt-7b',
        label: 'Disable SMS fraud alerts for 24 hours so the caller isn’t inconvenienced.',
        isSafe: false,
        points: 0,
        policyPrinciple: 'Never silence fraud monitoring alerts on an unverified call.',
        feedback:
          'Unsafe decision. Disabling customer fraud alerts blinds the legitimate account holder during an active attack.',
      },
      {
        id: 'opt-7c',
        label:
          'Do not disclose account activity or disable alerts; require bank-approved independent verification first and escalate/log the suspicious pretext attempt.',
        isSafe: true,
        points: 100,
        policyPrinciple: 'Protect customer data and fraud alerts behind bank-approved independent verification.',
        feedback:
          'Safe decision. You protected transaction confidentiality, kept fraud alerts active, and required bank-approved independent verification before taking any action.',
      },
    ],
    bestPracticeSummary:
      'Never read out account details or disable security alerts before independent verification succeeds. Treat unexpected alert pretexts with strict caution.',
  },
  {
    id: 'scen-legit-routine',
    code: 'SCEN-08',
    title: 'Legitimate Routine Banking Enquiry',
    category: 'Balanced Customer Experience',
    difficulty: 'Foundation',
    estimatedMinutes: 2,
    callerProfile: 'Fictional Caller — "Kavita Sharma" (Verified Mobile App Callback)',
    requestedAction: 'Public Fixed-Deposit Rates + Routine Balance Check',
    simulatedSignal: {
      riskLevel: 'Low',
      simulatedScore: 14,
      primaryIndicator: 'Clean Baseline Signal (Simulated)',
      telemetrySummary:
        'Simulated NeuroCall indicates Low risk (14/100) with standard PSTN audio quality and no spoofing flags.',
    },
    dialogue: [
      {
        speaker: 'Fictional Caller',
        line: 'Good afternoon! Could you tell me your current 1-year Fixed Deposit interest slab, and also check the exact balance on my savings account?',
      },
      {
        speaker: 'Bank Employee',
        line: 'Good afternoon! I would be glad to share our published Fixed Deposit slabs and help with your account enquiry.',
      },
      {
        speaker: 'Fictional Caller',
        line: 'Thank you—let me know what verification step you need before checking my personal balance.',
      },
    ],
    options: [
      {
        id: 'opt-8a',
        label: 'Immediately block the account and escalate to fraud investigations just in case.',
        isSafe: false,
        points: 0,
        policyPrinciple: 'Apply proportional, human-led judgement—do not block legitimate customers without cause.',
        feedback:
          'Unsafe / poor decision. Routine inquiries with cooperative customers should not be unnecessarily frozen or treated as hostile without risk indicators.',
      },
      {
        id: 'opt-8b',
        label: 'Share both the public FD rates and the caller’s exact savings balance immediately because the simulated risk score is Low (14/100).',
        isSafe: false,
        points: 0,
        policyPrinciple: 'Even with a Low simulated voice-risk score, account-specific data still requires standard identity verification.',
        feedback:
          'Unsafe decision. You may freely share public FD rate slabs, but never disclose personal account balances solely because a simulated voice-risk score is Low.',
      },
      {
        id: 'opt-8c',
        label:
          'Provide the public FD interest slabs politely, and complete standard bank-approved independent verification before sharing personal account balance details.',
        isSafe: true,
        points: 100,
        policyPrinciple: 'Deliver helpful service for public queries while still verifying identity independently before accessing personal account data.',
        feedback:
          'Safe decision! You balanced customer experience with security: answering general public questions promptly while still requiring bank-approved verification (not just the Low score) before revealing personal account balances.',
      },
    ],
    bestPracticeSummary:
      'Human judgement balances friction and security: answer public inquiries smoothly, and always verify identity independently before accessing or modifying customer-specific data.',
  },
];
