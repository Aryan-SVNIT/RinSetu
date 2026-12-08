import { PagePlaceholder } from './PagePlaceholder'

export function AnalyticsPage({ title }: { title: string }) {
  return (
    <PagePlaceholder title={title} description="Review collection trends and portfolio performance."
      heading="Portfolio analysis" message="Comparisons will appear once reporting data is connected." />
  )
}
