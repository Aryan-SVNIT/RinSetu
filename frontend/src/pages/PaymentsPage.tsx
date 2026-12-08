import { PagePlaceholder } from './PagePlaceholder'

export function PaymentsPage({ title }: { title: string }) {
  return (
    <PagePlaceholder title={title} description="Track confirmed payments and recovery transactions."
      heading="Payment ledger" message="Transactions will appear once payment confirmation is connected." />
  )
}
