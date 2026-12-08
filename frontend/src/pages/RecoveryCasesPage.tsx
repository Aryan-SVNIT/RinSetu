import { useRef, useState } from 'react'
import { CaseFilters } from '../components/cases/CaseFilters'
import { RecoveryCasesList } from '../components/cases/RecoveryCasesList'
import { demoCasesAsOfDate, demoRecoveryData } from '../data/demoRecovery'
import { demoCaseDetails } from '../data/demoCaseDetails'
import { RecoveryCaseDetailPage } from './RecoveryCaseDetailPage'
import type { RecoveryCaseFilters, RecoveryStatus } from '../types/recovery'

const emptyFilters: RecoveryCaseFilters = {
  search: '', status: '', priority: '', daysOverdue: '',
}

const metricStyle = 'border-l border-line pl-3 first:border-l-0 first:pl-0 sm:pl-5'

function isActiveCase(status: RecoveryStatus) {
  return status !== 'Resolved' && status !== 'Closed'
}

export function RecoveryCasesPage() {
  const [filters, setFilters] = useState<RecoveryCaseFilters>(emptyFilters)
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null)
  const returnScrollPosition = useRef(0)
  const cases = demoRecoveryData.cases
  const overdueCount = cases.filter((recoveryCase) => recoveryCase.daysOverdue > 0).length
  const highPriorityCount = cases.filter((recoveryCase) => recoveryCase.priority === 'High').length
  const followUpCount = cases.filter((recoveryCase) =>
    isActiveCase(recoveryCase.status)
      && recoveryCase.nextFollowUpDate !== null
      && recoveryCase.nextFollowUpDate <= demoCasesAsOfDate,
  ).length

  const searchText = filters.search.trim().toLocaleLowerCase()
  const filteredCases = cases.filter((recoveryCase) => {
    const matchesSearch = !searchText
      || recoveryCase.customerName.toLocaleLowerCase().includes(searchText)
      || recoveryCase.accountReference.toLocaleLowerCase().includes(searchText)
    const matchesStatus = !filters.status || recoveryCase.status === filters.status
    const matchesPriority = !filters.priority || recoveryCase.priority === filters.priority
    const matchesDays = filters.daysOverdue === ''
      || (filters.daysOverdue === 'not-overdue' && recoveryCase.daysOverdue === 0)
      || (filters.daysOverdue === '1-7' && recoveryCase.daysOverdue >= 1 && recoveryCase.daysOverdue <= 7)
      || (filters.daysOverdue === '8-30' && recoveryCase.daysOverdue >= 8 && recoveryCase.daysOverdue <= 30)
      || (filters.daysOverdue === '31+' && recoveryCase.daysOverdue >= 31)

    return matchesSearch && matchesStatus && matchesPriority && matchesDays
  })

  function openCase(caseId: string) {
    returnScrollPosition.current = window.scrollY
    setSelectedCaseId(caseId)
    window.scrollTo(0, 0)
  }

  function returnToCases() {
    const caseId = selectedCaseId
    setSelectedCaseId(null)
    window.requestAnimationFrame(() => {
      window.scrollTo(0, returnScrollPosition.current)
      if (!caseId) return
      const triggers = document.querySelectorAll<HTMLButtonElement>(`[data-case-view-trigger="${caseId}"]`)
      Array.from(triggers).find((trigger) => trigger.getClientRects().length > 0)?.focus()
    })
  }

  if (selectedCaseId) {
    const recoveryCase = cases.find((item) => item.caseId === selectedCaseId)
    const details = demoCaseDetails[selectedCaseId]

    if (!recoveryCase || !details || details.caseId !== recoveryCase.caseId) {
      return (
        <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-7 lg:px-9 lg:py-9">
          <button type="button" onClick={returnToCases} className="text-sm font-semibold text-navy-secondary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-secondary">Back to Recovery Cases</button>
          <p role="status" className="mt-6 rounded-panel border border-line bg-white p-5 text-sm text-secondary">Demo details are not available for this case.</p>
        </div>
      )
    }

    return <RecoveryCaseDetailPage recoveryCase={recoveryCase} details={details} onBack={returnToCases} />
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-6 sm:space-y-6 sm:px-7 sm:py-8 lg:px-9 lg:py-9">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="caption mb-1.5 font-semibold tracking-[0.12em] text-navy-secondary uppercase">Recovery workspace</p>
          <h1 className="text-[1.75rem] sm:text-3xl">Recovery Cases</h1>
          <p className="mt-2 text-sm leading-relaxed text-secondary sm:text-[15px]">Review and organize accounts that may need recovery follow-up.</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 sm:justify-end">
          <span className="inline-flex items-center gap-2 rounded-full bg-soft-lime px-3 py-1.5 text-[11px] font-bold tracking-[0.1em] text-shell-forest uppercase">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-shell-forest" />Demo data
          </span>
          <span className="text-xs text-secondary">Fictional records · no live account activity</span>
        </div>
      </header>

      <section aria-label="Recovery case summary" className="grid grid-cols-2 gap-y-4 rounded-panel border border-line bg-white px-4 py-4 sm:grid-cols-4 sm:px-5">
        <div className={metricStyle}><p className="text-xs text-secondary">Total cases</p><p className="mt-1 text-xl font-semibold tracking-tight text-primary">{cases.length}</p></div>
        <div className={metricStyle}><p className="text-xs text-secondary">Overdue</p><p className="mt-1 text-xl font-semibold tracking-tight text-primary">{overdueCount}</p></div>
        <div className={metricStyle}><p className="text-xs text-secondary">High priority</p><p className="mt-1 text-xl font-semibold tracking-tight text-primary">{highPriorityCount}</p></div>
        <div className={metricStyle}><p className="text-xs text-secondary">Follow-up due</p><p className="mt-1 text-xl font-semibold tracking-tight text-primary">{followUpCount}</p></div>
      </section>

      <CaseFilters filters={filters} onChange={setFilters} onReset={() => setFilters(emptyFilters)} />

      <p aria-live="polite" className="-mb-3 text-xs text-secondary">Showing {filteredCases.length} of {cases.length} demo cases · follow-up counts use active cases due by 8 Dec 2026</p>
      <RecoveryCasesList cases={filteredCases} onOpenCase={openCase} />
    </div>
  )
}
