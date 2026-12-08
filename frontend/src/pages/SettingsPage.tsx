import { PagePlaceholder } from './PagePlaceholder'

export function SettingsPage({ title }: { title: string }) {
  return (
    <PagePlaceholder title={title} description="Review workspace preferences and operational settings."
      heading="Workspace preferences" message="Configuration options will appear once settings management is connected." />
  )
}
