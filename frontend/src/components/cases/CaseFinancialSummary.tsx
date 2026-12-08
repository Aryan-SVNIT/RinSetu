import type { RecoveryCase, RecoveryCaseDetails } from '../../types/recovery'
import { formatIndianCurrency } from '../../utils/formatCurrency'

type CaseFinancialSummaryProps = {
  recoveryCase: RecoveryCase
  details: RecoveryCaseDetails
}

export function CaseFinancialSummary({ recoveryCase, details }: CaseFinancialSummaryProps) {
  const amounts = [
    { label: 'Original loan amount', amount: details.originalLoanAmountInr },
    { label: 'Recovered to date', amount: details.amountRecoveredInr },
    { label: 'Outstanding amount', amount: recoveryCase.outstandingInr },
    { label: 'Monthly EMI', amount: details.monthlyEmiInr, note: `Due on day ${details.emiDueDayOfMonth}` },
  ]

  return (
    <section aria-label="Financial summary" className="overflow-hidden rounded-panel border border-line bg-surface shadow-[0_1px_2px_rgba(16,44,40,0.035)]">
      <div className="border-b border-line px-5 py-4 sm:px-6">
        <h2>Financial summary</h2>
        <p className="caption mt-1">Synthetic principal-only example</p>
      </div>
      <dl className="grid grid-cols-2 divide-x divide-y divide-line sm:grid-cols-4 sm:divide-y-0">
        {amounts.map(({ label, amount, note }) => (
          <div key={label} data-financial-amount={label} data-amount-inr={amount} className="min-w-0 px-4 py-4 first:pl-4 sm:px-5 sm:py-5">
            <dt className="text-xs leading-relaxed text-secondary">{label}</dt>
            <dd className="mt-1.5 break-words text-[15px] font-semibold tabular-nums tracking-[-0.02em] text-primary sm:text-base">{formatIndianCurrency(amount)}</dd>
            {note && <p className="mt-1 text-[11px] text-secondary">{note}</p>}
          </div>
        ))}
      </dl>
      <p className="border-t border-line bg-page/60 px-5 py-3 text-xs leading-relaxed text-secondary sm:px-6">
        Demo calculation: original principal = recovered amount + outstanding amount. This simplified example is not real bank loan accounting.
      </p>
    </section>
  )
}
