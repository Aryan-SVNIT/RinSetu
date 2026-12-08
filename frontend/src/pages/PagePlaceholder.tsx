import { Card } from '../components/ui/Card'
import { PageHeader } from '../components/ui/Headers'

type PlaceholderProps = { title: string; description: string; heading: string; message: string }

export function PagePlaceholder({ title, description, heading, message }: PlaceholderProps) {
  return (
    <div className="max-w-4xl break-words">
      <PageHeader title={title} description={description} />
      <Card className="mt-6">
        <h2>{heading}</h2>
        <p className="mt-1 max-w-prose text-muted">{message}</p>
      </Card>
    </div>
  )
}
