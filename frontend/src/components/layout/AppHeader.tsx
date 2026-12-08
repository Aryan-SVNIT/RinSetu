import { Menu } from 'lucide-react'
import type { RefObject } from 'react'
import { useBackendHealth } from '../../hooks/useBackendHealth'
import { Badge } from '../ui/Badge'

type AppHeaderProps = {
  onMenuClick: () => void
  menuButtonRef: RefObject<HTMLButtonElement | null>
  mobileOpen: boolean
}

export function AppHeader({ onMenuClick, menuButtonRef, mobileOpen }: AppHeaderProps) {
  const connection = useBackendHealth()
  const connectionVariant = { Connected: 'success', Disconnected: 'danger', 'Checking…': 'neutral' } as const

  return (
    <header className="sticky top-0 z-30 flex h-[4.5rem] items-center gap-3 border-b border-line/90 bg-shell-white/95 px-4 backdrop-blur sm:px-7 lg:px-9">
      <button
        ref={menuButtonRef}
        type="button"
        className="inline-flex size-10 items-center justify-center rounded-control text-primary transition-colors hover:bg-page focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-secondary md:hidden"
        aria-label={mobileOpen ? 'Navigation menu open' : 'Open navigation menu'}
        aria-controls="app-navigation"
        aria-expanded={mobileOpen}
        onClick={onMenuClick}
      >
        <Menu size={21} aria-hidden="true" />
      </button>
      <div className="min-w-0 flex-1">
        <p className="caption mb-0.5 hidden sm:block">RinSetu <span aria-hidden="true" className="px-1.5 text-line">/</span> Recovery</p>
        <p className="truncate text-sm font-semibold tracking-[-0.015em] text-primary sm:text-[15px]">Recovery workspace</p>
      </div>
      <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
        <span className="caption hidden lg:inline">Backend</span>
        <span aria-live="polite" aria-label={`Backend health: ${connection}`}>
          <Badge variant={connectionVariant[connection]}>{connection}</Badge>
        </span>
      </div>
    </header>
  )
}
