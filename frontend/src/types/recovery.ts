export type RecoveryPriority = 'High' | 'Medium' | 'Low'

export type RecoveryStatus =
  | 'Promise missed'
  | 'Follow-up due'
  | 'Arrangement pending'
  | 'In progress'
  | 'Payment date agreed'
  | 'Resolved'
  | 'Closed'

export type RecoverySummary = {
  totalOutstandingInr: number
  recoveredThisMonthInr: number
  amountDueThisMonthInr: number
  overdueAccounts: number
}

export type CollectionPoint = {
  dateLabel: string
  collectedInr: number
}

export type RecoveryCase = {
  caseId: string
  accountReference: string
  customerName: string
  outstandingInr: number
  daysOverdue: number
  priority: RecoveryPriority
  assignedAgent: string
  status: RecoveryStatus
  nextFollowUpDate: string | null
}

export type RecoveryPromiseToPay = {
  amountInr: number
  promisedForDate: string
  recordedAt: string
}

export type RecoveryActivityType =
  | 'case-created'
  | 'assigned'
  | 'payment-received'
  | 'follow-up-scheduled'
  | 'promise-to-pay-recorded'
  | 'case-resolved'
  | 'case-closed'

export type RecoveryActivityEvent = {
  eventId: string
  occurredAt: string
  type: RecoveryActivityType
  title: string
  description: string
  amountInr?: number
}

export type RecoveryCaseDetails = {
  caseId: string
  loanType: 'Personal loan' | 'Two-wheeler loan' | 'Consumer loan' | 'Small business loan'
  loanStartedOn: string
  loanTenureMonths: number
  originalLoanAmountInr: number
  amountRecoveredInr: number
  monthlyEmiInr: number
  emiDueDayOfMonth: number
  promiseToPay?: RecoveryPromiseToPay
  activity: RecoveryActivityEvent[]
}

export type RecoveryCaseFilters = {
  search: string
  status: RecoveryStatus | ''
  priority: RecoveryPriority | ''
  daysOverdue: '' | 'not-overdue' | '1-7' | '8-30' | '31+'
}

export type PriorityFollowUp = {
  caseId: string
  reason: string
}

export type RecoveryDashboardData = {
  summary: RecoverySummary
  collectionTrend: CollectionPoint[]
  priorityFollowUps: PriorityFollowUp[]
  cases: RecoveryCase[]
}
