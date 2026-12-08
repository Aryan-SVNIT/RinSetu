import type { RecoveryDashboardData } from '../types/recovery'

// All names, IDs and figures below are fictional examples for the demo screen.
export const demoCasesAsOfDate = '2026-12-08'

export const demoRecoveryData = {
  summary: {
    totalOutstandingInr: 84_250_000,
    recoveredThisMonthInr: 7_460_000,
    amountDueThisMonthInr: 10_906_000,
    overdueAccounts: 1_284,
  },
  collectionTrend: [
    { dateLabel: '02 Dec', collectedInr: 87_000 },
    { dateLabel: '03 Dec', collectedInr: 112_000 },
    { dateLabel: '04 Dec', collectedInr: 96_000 },
    { dateLabel: '05 Dec', collectedInr: 143_000 },
    { dateLabel: '06 Dec', collectedInr: 121_000 },
    { dateLabel: '07 Dec', collectedInr: 155_000 },
    { dateLabel: '08 Dec', collectedInr: 168_000 },
  ],
  priorityFollowUps: [
    { caseId: 'RS-260184', reason: 'A recorded promise date has passed.' },
    { caseId: 'RS-260227', reason: 'Long-overdue account; review the pending arrangement.' },
    { caseId: 'RS-260209', reason: 'Scheduled follow-up is due for review.' },
  ],
  cases: [
    {
      caseId: 'RS-260184', accountReference: 'LN-•••-1842', customerName: 'Riya Mehta', outstandingInr: 235_000,
      daysOverdue: 18, priority: 'High', assignedAgent: 'Kavita Rao', status: 'Promise missed', nextFollowUpDate: '2026-12-07',
    },
    {
      caseId: 'RS-260209', accountReference: 'LN-•••-2096', customerName: 'Manoj Kumar', outstandingInr: 86_000,
      daysOverdue: 11, priority: 'Medium', assignedAgent: 'Nitin Shah', status: 'Follow-up due', nextFollowUpDate: '2026-12-08',
    },
    {
      caseId: 'RS-260227', accountReference: 'LN-•••-2271', customerName: 'Asha Iyer', outstandingInr: 415_000,
      daysOverdue: 38, priority: 'High', assignedAgent: 'Dev Malhotra', status: 'Arrangement pending', nextFollowUpDate: '2026-12-11',
    },
    {
      caseId: 'RS-260251', accountReference: 'LN-•••-2515', customerName: 'Farhan Ali', outstandingInr: 127_500,
      daysOverdue: 6, priority: 'Medium', assignedAgent: 'Nitin Shah', status: 'In progress', nextFollowUpDate: '2026-12-10',
    },
    {
      caseId: 'RS-260266', accountReference: 'LN-•••-2668', customerName: 'Nisha Verma', outstandingInr: 59_000,
      daysOverdue: 3, priority: 'Low', assignedAgent: 'Kavita Rao', status: 'Payment date agreed', nextFollowUpDate: '2026-12-15',
    },
    {
      caseId: 'RS-260278', accountReference: 'LN-•••-2783', customerName: 'Geeta Desai', outstandingInr: 72_000,
      daysOverdue: 0, priority: 'Low', assignedAgent: 'Dev Malhotra', status: 'In progress', nextFollowUpDate: '2026-12-09',
    },
    {
      caseId: 'RS-260281', accountReference: 'LN-•••-2814', customerName: 'Arjun Bose', outstandingInr: 310_000,
      daysOverdue: 24, priority: 'High', assignedAgent: 'Kavita Rao', status: 'Follow-up due', nextFollowUpDate: '2026-12-08',
    },
    {
      caseId: 'RS-260299', accountReference: 'LN-•••-2992', customerName: 'Leela Nair', outstandingInr: 0,
      daysOverdue: 0, priority: 'Low', assignedAgent: 'Nitin Shah', status: 'Resolved', nextFollowUpDate: null,
    },
    {
      caseId: 'RS-260311', accountReference: 'LN-•••-3117', customerName: 'Sameer Khan', outstandingInr: 0,
      daysOverdue: 0, priority: 'Medium', assignedAgent: 'Dev Malhotra', status: 'Closed', nextFollowUpDate: null,
    },
    {
      caseId: 'RS-260322', accountReference: 'LN-•••-3225', customerName: 'Pooja Shah', outstandingInr: 180_000,
      daysOverdue: 0, priority: 'Medium', assignedAgent: 'Nitin Shah', status: 'In progress', nextFollowUpDate: '2026-12-12',
    },
  ],
} satisfies RecoveryDashboardData
