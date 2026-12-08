import { useState } from 'react'
import { Palette, Type, MousePointer2, Tags } from 'lucide-react'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { useBackendHealth } from '../hooks/useBackendHealth'

const palette = [
  ['Forest green', 'shell-forest'], ['Secondary green', 'navy-secondary'], ['Warm ivory', 'shell-ivory'],
  ['White', 'shell-white'], ['Soft lime', 'soft-lime'], ['Primary text', 'primary'],
  ['Secondary text', 'secondary'], ['Subtle border', 'line'], ['Success', 'success'],
  ['Warning', 'warning'], ['Danger', 'danger'],
] as const

export function DesignPreview() {
  const connection = useBackendHealth()
  const [message, setMessage] = useState('Choose an enabled button to test it.')
  const statusVariant = { Connected: 'success', Disconnected: 'danger', 'Checking…': 'neutral' } as const

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1440px] space-y-5 px-4 py-6 sm:space-y-6 sm:px-7 sm:py-8 lg:px-9 lg:py-9">
      <section className="grid min-w-0 grid-cols-1 gap-7 rounded-panel bg-shell-forest p-5 text-shell-white shadow-[0_8px_24px_rgba(16,44,40,0.08)] sm:p-8 lg:grid-cols-[1fr_20rem] lg:items-center">
        <div className="min-w-0">
          <p className="mb-3 text-[11px] font-semibold tracking-[0.17em] text-soft-lime uppercase">RinSetu · Frontend foundations</p>
          <h1 className="text-[1.85rem] leading-tight font-semibold tracking-[-0.04em] sm:text-4xl">Foundations preview</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/70 sm:text-[15px]">
            A live look at the colors, type and shared components behind the RinSetu workspace.
          </p>
        </div>
        <dl className="min-w-0 space-y-3 rounded-control border border-white/50 bg-shell-white p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sm text-secondary">Frontend status</dt>
            <dd><Badge>Running</Badge></dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-sm text-secondary">Backend connection</dt>
            <dd aria-live="polite"><Badge variant={statusVariant[connection]}>{connection}</Badge></dd>
          </div>
        </dl>
      </section>

      <Card>
        <h2 className="flex items-center gap-2.5"><Palette size={18} strokeWidth={1.8} aria-hidden="true" className="text-navy-secondary" />Color palette</h2>
        <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
          {palette.map(([name, token]) => (
            <li key={token}>
              <div aria-hidden="true" className="mb-2.5 h-11 rounded-control border border-line" style={{ backgroundColor: `var(--color-${token})` }} />
              <span className="text-xs font-medium text-secondary sm:text-[13px]">{name}</span>
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="flex items-center gap-2.5"><Type size={18} strokeWidth={1.8} aria-hidden="true" className="text-navy-secondary" />Typography</h2>
          <div className="mt-5 space-y-3 border-l-2 border-soft-lime pl-4">
            <p className="text-xl font-semibold tracking-tight">Section heading</p>
            <p>Body text for details and instructions.</p>
            <p className="caption">Caption for supporting information</p>
          </div>
        </Card>
        <Card>
          <h2 className="flex items-center gap-2.5"><Tags size={18} strokeWidth={1.8} aria-hidden="true" className="text-navy-secondary" />Badges</h2>
          <div className="mt-5 flex flex-wrap gap-2">
            <Badge>Neutral</Badge><Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge><Badge variant="danger">Danger</Badge>
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="flex items-center gap-2.5"><MousePointer2 size={18} strokeWidth={1.8} aria-hidden="true" className="text-navy-secondary" />Buttons</h2>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button onClick={() => setMessage('Primary button selected.')}>Primary</Button>
          <Button variant="secondary" onClick={() => setMessage('Secondary button selected.')}>Secondary</Button>
          <Button variant="danger" onClick={() => setMessage('Danger button selected.')}>Danger</Button>
          <Button variant="secondary" disabled>Disabled</Button>
          <Button loading>Loading</Button>
        </div>
        <p role="status" className="caption mt-4">{message}</p>
      </Card>
    </div>
  )
}
