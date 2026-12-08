import { Menu } from 'lucide-react'
import type { RefObject } from 'react'

type AppHeaderProps = {
  onMenuClick: () => void
  menuButtonRef: RefObject<HTMLButtonElement | null>
  mobileOpen: boolean
}

export function AppHeader({ onMenuClick, menuButtonRef, mobileOpen }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-[4.5rem] items-center gap-3 border-b border-line/90 bg-shell-white/95 px-4 backdrop-blur sm:px-7 lg:px-9">
      <button
        ref={menuButtonRef}
        type="button"
        className="inline-flex size-10 items-center justify-center rounded-control text-primary transition-colors hover:bg-page focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-secondary md:hidden"
        aria-label="Open navigation menu"
        aria-controls="app-navigation"
        aria-expanded={mobileOpen}
        onClick={onMenuClick}
      >
        <Menu size={21} aria-hidden="true" />
      </button>
      <div className="min-w-0 flex-1">
        <p className="caption mb-0.5 hidden sm:block">Workspace <span aria-hidden="true" className="px-1.5 text-line">/</span> Foundations</p>
        <p className="truncate text-sm font-semibold tracking-[-0.015em] text-primary sm:text-[15px]">Design preview</p>
      </div>
      <span className="hidden shrink-0 items-center gap-2 rounded-full border border-line bg-shell-ivory px-3 py-1.5 text-[11px] font-semibold tracking-wide text-shell-forest sm:inline-flex sm:text-xs">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-shell-forest" />
        Foundations
      </span>
    </header>
  )
}
