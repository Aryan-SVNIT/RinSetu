import type { RiskLevel } from '../components/ui/Indicators'

export interface RecoveryCase {
  id: string
  borrower: string
  account: string
  loan: string
  intake: string
  original: number
  dpd: number
  risk: RiskLevel
  score: number | null
  reason: string
  agent: string | null
  followUp: string | null
}

export interface Portfolio {
  cases: RecoveryCase[]
  agents: { id: string; name: string }[]
  payments: { caseId: string; date: string; amount: number; status: 'Confirmed' | 'Pending' | 'Failed' }[]
  promises: { caseId: string; recorded: string; due: string; amount: number; status: 'Upcoming' | 'Broken' | 'Fulfilled' }[]
  visits: { caseId: string; date: string; agent: string }[]
}

export type CaseRow = RecoveryCase & {
  recovered: number
  remaining: number
  status: 'Active' | 'Resolved'
  assignee: string
}
