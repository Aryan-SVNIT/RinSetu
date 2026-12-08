import { Layers, X } from 'lucide-react'
import type { RefObject } from 'react'
import { navigationItems } from '../../config/navigation'

type SidebarProps = {
  currentView: 'overview' | 'cases'
  mobileOpen: boolean
  onClose: () => void
  onNavigate: (label: string) => void
  onViewChange: (view: 'overview' | 'cases') => void
  firstItemRef: RefObject<HTMLButtonElement | null>
}

export function Sidebar({ currentView, mobileOpen, onClose, onNavigate, onViewChange, firstItemRef }: SidebarProps) {
  const firstActionLabel = navigationItems.find(({ view }) => view !== currentView)?.label

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="fixed inset-0 z-40 cursor-default bg-navy/25 backdrop-blur-[2px] md:hidden"
          onClick={onClose}
        />
      )}
      <aside
        id="app-navigation"
        aria-label="Main navigation"
        role={mobileOpen ? 'dialog' : undefined}
        aria-modal={mobileOpen || undefined}
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(18rem,88vw)] flex-col border-r border-line bg-shell-white text-primary shadow-2xl transition-[transform,visibility] duration-200 md:static md:z-auto md:min-h-screen md:w-[4.5rem] md:shrink-0 md:translate-x-0 md:shadow-none md:visible lg:w-[15.5rem] ${mobileOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'}`}
      >
        <div className="flex h-[4.5rem] shrink-0 items-center justify-between border-b border-line px-4 lg:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-shell-forest text-white shadow-sm">
              <Layers size={18} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div className="hidden min-w-0 lg:block">
              <p className="truncate text-base font-semibold tracking-[-0.03em] text-shell-forest">RinSetu</p>
              <p className="mt-0.5 text-[10px] font-semibold tracking-[0.14em] text-secondary uppercase">Recovery workspace</p>
            </div>
          </div>
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-control text-secondary transition-colors hover:bg-page hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-secondary md:hidden"
            aria-label="Close navigation menu"
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <nav className="flex-1 space-y-1 px-2 py-6 lg:px-3">
          <p className="hidden px-3 pb-3 text-[10px] font-semibold tracking-[0.16em] text-secondary/75 uppercase lg:block">Workspace</p>
          {navigationItems.map(({ label, icon: Icon, view }) => {
            const isCurrent = view === currentView
            const itemClass = `group flex min-h-11 w-full items-center justify-center gap-3 rounded-control px-2 text-left text-sm transition-colors lg:justify-start lg:px-3 ${isCurrent ? 'border-l-2 border-soft-lime bg-page font-semibold text-shell-forest' : 'font-medium text-secondary hover:bg-page hover:text-shell-forest'}`
            const itemContent = (
              <>
                <Icon size={18} strokeWidth={1.75} aria-hidden="true" className="shrink-0 transition-colors group-hover:text-shell-forest" />
                <span className="hidden truncate lg:inline">{label}</span>
              </>
            )

            return (
              <button
                type="button"
                ref={label === firstActionLabel ? firstItemRef : undefined}
                key={label}
                aria-label={label}
                title={label}
                className={`${itemClass} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-secondary`}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => {
                  if (view) onViewChange(view)
                  else onNavigate(label)
                }}
              >
                {itemContent}
              </button>
            )
          })}
        </nav>
        <div className="hidden border-t border-line px-5 py-5 text-xs leading-relaxed text-secondary lg:block">
          Smarter Recovery.<br />Stronger Trust.
        </div>
      </aside>
    </>
  )
}
