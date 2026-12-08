import { Bell, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { Button } from '../ui/Button'

type HeaderProps = {
  title: string
  collapsed: boolean
  drawerOpen: boolean
  onToggle: () => void
  onOpen: () => void
}

export function Header({ title, collapsed, drawerOpen, onToggle, onOpen }: HeaderProps) {
  return (
    <header className="flex min-h-16 shrink-0 items-center justify-between gap-2 border-b border-line bg-surface px-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <div className="hidden lg:block">
          <Button id="desktop-nav-toggle" variant="secondary" aria-controls="desktop-nav" aria-expanded={!collapsed}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={onToggle}>
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </Button>
        </div>
        <div className="lg:hidden">
          <Button id="mobile-nav-toggle" variant="secondary" aria-label="Open navigation" aria-haspopup="dialog"
            aria-controls="mobile-navigation" aria-expanded={drawerOpen} onClick={onOpen}><Menu size={18} /></Button>
        </div>
        <span className="truncate font-semibold">{title}</span>
      </div>
      <div className="flex shrink-0 items-center gap-3 text-muted">
        <span className="flex items-center gap-1 text-xs" title="Notifications placeholder">
          <Bell size={17} aria-hidden="true" /><span className="sr-only sm:not-sr-only">Notifications placeholder</span>
        </span>
        <span className="flex items-center gap-2 border-l border-line pl-3">
          <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-brand-secondary text-xs font-semibold text-surface">DM</span>
          <span className="sr-only text-sm font-medium text-primary sm:not-sr-only">Demo Manager</span>
        </span>
      </div>
    </header>
  )
}
