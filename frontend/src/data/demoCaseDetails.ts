import type { RecoveryCaseDetails } from '../types/recovery'

// Every detail key and caseId matches one record in demoRecoveryData.cases.
// These figures are synthetic principal-only examples, not bank loan accounting.
export const demoCaseDetails: Record<string, RecoveryCaseDetails> = {
  'RS-260184': {
    caseId: 'RS-260184', loanType: 'Personal loan', loanStartedOn: '2025-01-15', loanTenureMonths: 24,
    originalLoanAmountInr: 500_000, amountRecoveredInr: 265_000, monthlyEmiInr: 20_833, emiDueDayOfMonth: 5,
    promiseToPay: { amountInr: 25_000, promisedForDate: '2026-12-07', recordedAt: '2026-11-30T10:30:00+05:30' },
    activity: [
      { eventId: 'RS-260184-created', occurredAt: '2026-05-01T09:00:00+05:30', type: 'case-created', title: 'Recovery case created', description: 'Synthetic demo case added to the recovery workspace.' },
      { eventId: 'RS-260184-assigned', occurredAt: '2026-05-02T10:00:00+05:30', type: 'assigned', title: 'Recovery agent assigned', description: 'Assigned to Kavita Rao in the demo record.' },
      { eventId: 'RS-260184-payment-1', occurredAt: '2026-09-15T13:10:00+05:30', type: 'payment-received', title: 'Synthetic payment received', description: 'Illustrative historical payment in the demo timeline.', amountInr: 200_000 },
      { eventId: 'RS-260184-payment-2', occurredAt: '2026-10-15T13:10:00+05:30', type: 'payment-received', title: 'Synthetic payment received', description: 'Illustrative historical payment in the demo timeline.', amountInr: 65_000 },
      { eventId: 'RS-260184-promise', occurredAt: '2026-11-30T10:30:00+05:30', type: 'promise-to-pay-recorded', title: 'Promise to pay recorded', description: 'A synthetic promise was recorded for 7 Dec 2026.' },
      { eventId: 'RS-260184-follow-up', occurredAt: '2026-12-07T09:00:00+05:30', type: 'follow-up-scheduled', title: 'Follow-up date reached', description: 'The demo promise date is now past due.' },
    ],
  },
  'RS-260209': {
    caseId: 'RS-260209', loanType: 'Consumer loan', loanStartedOn: '2024-02-10', loanTenureMonths: 24,
    originalLoanAmountInr: 200_000, amountRecoveredInr: 114_000, monthlyEmiInr: 8_333, emiDueDayOfMonth: 8,
    activity: [
      { eventId: 'RS-260209-created', occurredAt: '2026-07-10T09:00:00+05:30', type: 'case-created', title: 'Recovery case created', description: 'Synthetic demo case added to the recovery workspace.' },
      { eventId: 'RS-260209-assigned', occurredAt: '2026-07-11T10:00:00+05:30', type: 'assigned', title: 'Recovery agent assigned', description: 'Assigned to Nitin Shah in the demo record.' },
      { eventId: 'RS-260209-payment-1', occurredAt: '2026-10-20T12:00:00+05:30', type: 'payment-received', title: 'Synthetic payment received', description: 'Illustrative historical payment in the demo timeline.', amountInr: 64_000 },
      { eventId: 'RS-260209-payment-2', occurredAt: '2026-11-20T12:00:00+05:30', type: 'payment-received', title: 'Synthetic payment received', description: 'Illustrative historical payment in the demo timeline.', amountInr: 50_000 },
      { eventId: 'RS-260209-follow-up', occurredAt: '2026-12-08T09:00:00+05:30', type: 'follow-up-scheduled', title: 'Follow-up due', description: 'A synthetic follow-up date is due for review.' },
    ],
  },
  'RS-260227': {
    caseId: 'RS-260227', loanType: 'Small business loan', loanStartedOn: '2023-09-12', loanTenureMonths: 36,
    originalLoanAmountInr: 750_000, amountRecoveredInr: 335_000, monthlyEmiInr: 20_833, emiDueDayOfMonth: 12,
    activity: [
      { eventId: 'RS-260227-created', occurredAt: '2026-04-01T09:00:00+05:30', type: 'case-created', title: 'Recovery case created', description: 'Synthetic demo case added to the recovery workspace.' },
      { eventId: 'RS-260227-assigned', occurredAt: '2026-04-02T10:00:00+05:30', type: 'assigned', title: 'Recovery agent assigned', description: 'Assigned to Dev Malhotra in the demo record.' },
      { eventId: 'RS-260227-payment-1', occurredAt: '2026-09-01T12:00:00+05:30', type: 'payment-received', title: 'Synthetic payment received', description: 'Illustrative historical payment in the demo timeline.', amountInr: 200_000 },
      { eventId: 'RS-260227-payment-2', occurredAt: '2026-10-01T12:00:00+05:30', type: 'payment-received', title: 'Synthetic payment received', description: 'Illustrative historical payment in the demo timeline.', amountInr: 135_000 },
      { eventId: 'RS-260227-arrangement', occurredAt: '2026-12-01T11:00:00+05:30', type: 'follow-up-scheduled', title: 'Arrangement review scheduled', description: 'A synthetic review date is set for 11 Dec 2026.' },
    ],
  },
  'RS-260251': {
    caseId: 'RS-260251', loanType: 'Two-wheeler loan', loanStartedOn: '2024-03-20', loanTenureMonths: 24,
    originalLoanAmountInr: 250_000, amountRecoveredInr: 122_500, monthlyEmiInr: 10_417, emiDueDayOfMonth: 20,
    activity: [
      { eventId: 'RS-260251-created', occurredAt: '2026-05-12T09:00:00+05:30', type: 'case-created', title: 'Recovery case created', description: 'Synthetic demo case added to the recovery workspace.' },
      { eventId: 'RS-260251-assigned', occurredAt: '2026-05-13T10:00:00+05:30', type: 'assigned', title: 'Recovery agent assigned', description: 'Assigned to Nitin Shah in the demo record.' },
      { eventId: 'RS-260251-payment-1', occurredAt: '2026-10-25T12:00:00+05:30', type: 'payment-received', title: 'Synthetic payment received', description: 'Illustrative historical payment in the demo timeline.', amountInr: 80_000 },
      { eventId: 'RS-260251-payment-2', occurredAt: '2026-11-25T12:00:00+05:30', type: 'payment-received', title: 'Synthetic payment received', description: 'Illustrative historical payment in the demo timeline.', amountInr: 42_500 },
      { eventId: 'RS-260251-follow-up', occurredAt: '2026-12-10T09:00:00+05:30', type: 'follow-up-scheduled', title: 'Next follow-up scheduled', description: 'A synthetic follow-up is scheduled for 10 Dec 2026.' },
    ],
  },
  'RS-260266': {
    caseId: 'RS-260266', loanType: 'Personal loan', loanStartedOn: '2024-06-05', loanTenureMonths: 24,
    originalLoanAmountInr: 120_000, amountRecoveredInr: 61_000, monthlyEmiInr: 5_000, emiDueDayOfMonth: 5,
    promiseToPay: { amountInr: 30_000, promisedForDate: '2026-12-15', recordedAt: '2026-12-04T11:00:00+05:30' },
    activity: [
      { eventId: 'RS-260266-created', occurredAt: '2026-06-05T09:00:00+05:30', type: 'case-created', title: 'Recovery case created', description: 'Synthetic demo case added to the recovery workspace.' },
      { eventId: 'RS-260266-assigned', occurredAt: '2026-06-06T10:00:00+05:30', type: 'assigned', title: 'Recovery agent assigned', description: 'Assigned to Kavita Rao in the demo record.' },
      { eventId: 'RS-260266-payment-1', occurredAt: '2026-10-05T12:00:00+05:30', type: 'payment-received', title: 'Synthetic payment received', description: 'Illustrative historical payment in the demo timeline.', amountInr: 40_000 },
      { eventId: 'RS-260266-payment-2', occurredAt: '2026-11-05T12:00:00+05:30', type: 'payment-received', title: 'Synthetic payment received', description: 'Illustrative historical payment in the demo timeline.', amountInr: 21_000 },
      { eventId: 'RS-260266-promise', occurredAt: '2026-12-04T11:00:00+05:30', type: 'promise-to-pay-recorded', title: 'Promise to pay recorded', description: 'A synthetic promise was recorded for 15 Dec 2026.' },
      { eventId: 'RS-260266-follow-up', occurredAt: '2026-12-15T09:00:00+05:30', type: 'follow-up-scheduled', title: 'Next follow-up scheduled', description: 'A synthetic follow-up is scheduled for the promised date.' },
    ],
  },
  'RS-260278': {
    caseId: 'RS-260278', loanType: 'Two-wheeler loan', loanStartedOn: '2025-02-18', loanTenureMonths: 24,
    originalLoanAmountInr: 180_000, amountRecoveredInr: 108_000, monthlyEmiInr: 7_500, emiDueDayOfMonth: 18,
    activity: [
      { eventId: 'RS-260278-created', occurredAt: '2026-07-02T09:00:00+05:30', type: 'case-created', title: 'Recovery case created', description: 'Synthetic demo case added to the recovery workspace.' },
      { eventId: 'RS-260278-assigned', occurredAt: '2026-07-03T10:00:00+05:30', type: 'assigned', title: 'Recovery agent assigned', description: 'Assigned to Dev Malhotra in the demo record.' },
      { eventId: 'RS-260278-payment-1', occurredAt: '2026-10-18T12:00:00+05:30', type: 'payment-received', title: 'Synthetic payment received', description: 'Illustrative historical payment in the demo timeline.', amountInr: 60_000 },
      { eventId: 'RS-260278-payment-2', occurredAt: '2026-11-18T12:00:00+05:30', type: 'payment-received', title: 'Synthetic payment received', description: 'Illustrative historical payment in the demo timeline.', amountInr: 48_000 },
      { eventId: 'RS-260278-follow-up', occurredAt: '2026-12-09T09:00:00+05:30', type: 'follow-up-scheduled', title: 'Next follow-up scheduled', description: 'A synthetic follow-up is scheduled for 9 Dec 2026.' },
    ],
  },
  'RS-260281': {
    caseId: 'RS-260281', loanType: 'Small business loan', loanStartedOn: '2024-01-08', loanTenureMonths: 36,
    originalLoanAmountInr: 600_000, amountRecoveredInr: 290_000, monthlyEmiInr: 16_667, emiDueDayOfMonth: 8,
    activity: [
      { eventId: 'RS-260281-created', occurredAt: '2026-03-08T09:00:00+05:30', type: 'case-created', title: 'Recovery case created', description: 'Synthetic demo case added to the recovery workspace.' },
      { eventId: 'RS-260281-assigned', occurredAt: '2026-03-09T10:00:00+05:30', type: 'assigned', title: 'Recovery agent assigned', description: 'Assigned to Kavita Rao in the demo record.' },
      { eventId: 'RS-260281-payment-1', occurredAt: '2026-10-08T12:00:00+05:30', type: 'payment-received', title: 'Synthetic payment received', description: 'Illustrative historical payment in the demo timeline.', amountInr: 150_000 },
      { eventId: 'RS-260281-payment-2', occurredAt: '2026-11-08T12:00:00+05:30', type: 'payment-received', title: 'Synthetic payment received', description: 'Illustrative historical payment in the demo timeline.', amountInr: 140_000 },
      { eventId: 'RS-260281-follow-up', occurredAt: '2026-12-08T09:00:00+05:30', type: 'follow-up-scheduled', title: 'Follow-up due', description: 'A synthetic follow-up date is due for review.' },
    ],
  },
  'RS-260299': {
    caseId: 'RS-260299', loanType: 'Consumer loan', loanStartedOn: '2023-12-02', loanTenureMonths: 24,
    originalLoanAmountInr: 150_000, amountRecoveredInr: 150_000, monthlyEmiInr: 6_250, emiDueDayOfMonth: 2,
    activity: [
      { eventId: 'RS-260299-created', occurredAt: '2026-02-02T09:00:00+05:30', type: 'case-created', title: 'Recovery case created', description: 'Synthetic demo case added to the recovery workspace.' },
      { eventId: 'RS-260299-assigned', occurredAt: '2026-02-03T10:00:00+05:30', type: 'assigned', title: 'Recovery agent assigned', description: 'Assigned to Nitin Shah in the demo record.' },
      { eventId: 'RS-260299-payment-1', occurredAt: '2026-08-02T12:00:00+05:30', type: 'payment-received', title: 'Synthetic payment received', description: 'Illustrative historical payment in the demo timeline.', amountInr: 75_000 },
      { eventId: 'RS-260299-payment-2', occurredAt: '2026-09-02T12:00:00+05:30', type: 'payment-received', title: 'Synthetic payment received', description: 'Illustrative historical payment in the demo timeline.', amountInr: 75_000 },
      { eventId: 'RS-260299-resolved', occurredAt: '2026-10-02T15:00:00+05:30', type: 'case-resolved', title: 'Case resolved', description: 'Synthetic demo balance reached zero; no real account was updated.' },
    ],
  },
  'RS-260311': {
    caseId: 'RS-260311', loanType: 'Personal loan', loanStartedOn: '2024-04-11', loanTenureMonths: 24,
    originalLoanAmountInr: 100_000, amountRecoveredInr: 100_000, monthlyEmiInr: 4_167, emiDueDayOfMonth: 11,
    activity: [
      { eventId: 'RS-260311-created', occurredAt: '2026-02-11T09:00:00+05:30', type: 'case-created', title: 'Recovery case created', description: 'Synthetic demo case added to the recovery workspace.' },
      { eventId: 'RS-260311-assigned', occurredAt: '2026-02-12T10:00:00+05:30', type: 'assigned', title: 'Recovery agent assigned', description: 'Assigned to Dev Malhotra in the demo record.' },
      { eventId: 'RS-260311-payment-1', occurredAt: '2026-08-11T12:00:00+05:30', type: 'payment-received', title: 'Synthetic payment received', description: 'Illustrative historical payment in the demo timeline.', amountInr: 50_000 },
      { eventId: 'RS-260311-payment-2', occurredAt: '2026-09-11T12:00:00+05:30', type: 'payment-received', title: 'Synthetic payment received', description: 'Illustrative historical payment in the demo timeline.', amountInr: 50_000 },
      { eventId: 'RS-260311-closed', occurredAt: '2026-10-11T15:00:00+05:30', type: 'case-closed', title: 'Case closed', description: 'Synthetic demo case marked closed; no real account was updated.' },
    ],
  },
  'RS-260322': {
    caseId: 'RS-260322', loanType: 'Small business loan', loanStartedOn: '2025-03-22', loanTenureMonths: 36,
    originalLoanAmountInr: 360_000, amountRecoveredInr: 180_000, monthlyEmiInr: 10_000, emiDueDayOfMonth: 22,
    activity: [
      { eventId: 'RS-260322-created', occurredAt: '2026-06-22T09:00:00+05:30', type: 'case-created', title: 'Recovery case created', description: 'Synthetic demo case added to the recovery workspace.' },
      { eventId: 'RS-260322-assigned', occurredAt: '2026-06-23T10:00:00+05:30', type: 'assigned', title: 'Recovery agent assigned', description: 'Assigned to Nitin Shah in the demo record.' },
      { eventId: 'RS-260322-payment-1', occurredAt: '2026-10-22T12:00:00+05:30', type: 'payment-received', title: 'Synthetic payment received', description: 'Illustrative historical payment in the demo timeline.', amountInr: 90_000 },
      { eventId: 'RS-260322-payment-2', occurredAt: '2026-11-22T12:00:00+05:30', type: 'payment-received', title: 'Synthetic payment received', description: 'Illustrative historical payment in the demo timeline.', amountInr: 90_000 },
      { eventId: 'RS-260322-follow-up', occurredAt: '2026-12-12T09:00:00+05:30', type: 'follow-up-scheduled', title: 'Next follow-up scheduled', description: 'A synthetic follow-up is scheduled for 12 Dec 2026.' },
    ],
  },
}
