import { ComponentExamples } from './ComponentExamples'
import { useState } from 'react'
import { Layers, Palette, Type, MousePointer2, Tags } from 'lucide-react'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { useBackendHealth } from '../hooks/useBackendHealth'

const palette = [
  ['Forest green', 'brand'], ['Secondary green', 'brand-secondary'], ['Soft lime', 'accent'],
  ['Page', 'page'], ['Surface', 'surface'], ['Secondary text', 'secondary'],
  ['Primary text', 'primary'], ['Border', 'line'], ['Success', 'success'], ['Warning', 'warning'], ['Danger', 'danger'],
] as const

export function DesignPreview() {
  const connection = useBackendHealth()
  const [message, setMessage] = useState('Choose an enabled button to test it.')
  const statusVariant = { Connected: 'success', Disconnected: 'danger', 'Checking…': 'neutral' } as const

  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-2 text-xl font-bold tracking-tight">
            <span className="rounded-control bg-brand p-2 text-surface"><Layers size={20} aria-hidden="true" /></span>
            RinSetu (ऋणसेतु)
          </div>
          <span className="caption">Smarter Recovery. Stronger Trust.</span>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-5 px-5 py-6 sm:px-8 sm:py-10">
        <section className="grid gap-8 rounded-panel bg-brand p-6 text-surface sm:p-9 lg:grid-cols-[1fr_19rem] lg:items-center">
          <div>
            <p className="mb-3 text-xs font-semibold tracking-widest text-line uppercase">Design system</p>
            <h1>Foundations preview</h1>
          </div>
          <dl className="space-y-3 border-t border-surface/25 pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
            <div className="flex items-center justify-between gap-2"><dt className="text-sm">Frontend status</dt><dd><Badge>Running</Badge></dd></div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-sm">Backend connection status</dt>
              <dd aria-live="polite" className="rounded-full bg-surface text-xs"><Badge variant={statusVariant[connection]}>{connection}</Badge></dd>
            </div>
          </dl>
        </section>
        <Card>
          <h2 className="flex items-center gap-3"><Palette size={20} aria-hidden="true" />Color palette</h2>
          <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-5">
            {palette.map(([name, token]) => (
              <li key={token}>
                <div aria-hidden="true" className="mb-2 h-10 rounded-control border border-brand/10" style={{ backgroundColor: `var(--color-${token})` }} />
                <span className="text-sm font-medium">{name}</span>
              </li>
            ))}
          </ul>
        </Card>
        <div className="grid gap-5 md:grid-cols-2">
          <Card>
            <h2 className="flex items-center gap-3"><Type size={20} aria-hidden="true" />Typography</h2>
            <div className="mt-5 space-y-3 border-l-2 border-accent pl-4">
              <p className="text-xl font-semibold tracking-tight">Section heading</p>
              <p>Body text for details and instructions.</p>
              <p className="caption">Caption for supporting information</p>
            </div>
          </Card>
          <Card>
            <h2 className="flex items-center gap-3"><Tags size={20} aria-hidden="true" />Badges</h2>
            <div className="mt-5 flex flex-wrap gap-2">
              <Badge>Neutral</Badge><Badge variant="success">Success</Badge>
              <Badge variant="warning">Warning</Badge><Badge variant="danger">Danger</Badge>
            </div>
          </Card>
        </div>
        <Card>
          <h2 className="flex items-center gap-3"><MousePointer2 size={20} aria-hidden="true" />Buttons</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button onClick={() => setMessage('Primary button selected.')}>Primary</Button>
            <Button variant="secondary" onClick={() => setMessage('Secondary button selected.')}>Secondary</Button>
            <Button variant="danger" onClick={() => setMessage('Danger button selected.')}>Danger</Button>
            <Button variant="secondary" disabled>Disabled</Button>
            <Button loading>Loading</Button>
          </div>
          <p role="status" className="caption mt-4">{message}</p>
        </Card>
        <ComponentExamples />
      </main>
    </>
  )
}
