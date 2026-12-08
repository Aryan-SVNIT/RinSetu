import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AppHeader } from './AppHeader'
import { Sidebar } from './Sidebar'

type AppLayoutProps = {
  children: ReactNode
  currentView: 'overview' | 'cases'
  onViewChange: (view: 'overview' | 'cases') => void
}

export function AppLayout({ children, currentView, onViewChange }: AppLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const firstItemRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!mobileOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMobileOpen(false)
        menuButtonRef.current?.focus()
        return
      }

      if (event.key === 'Tab') {
        const drawer = document.getElementById('app-navigation')
        const focusable = drawer?.querySelectorAll<HTMLElement>('button:not(:disabled)')
        if (!focusable?.length) return

        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (!drawer?.contains(document.activeElement)) {
          event.preventDefault()
          const destination = event.shiftKey ? last : first
          destination.focus()
          return
        }

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileOpen])

  function openMobileMenu() {
    setMobileOpen(true)
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => firstItemRef.current?.focus())
    })
  }

  function closeMobileMenu() {
    setMobileOpen(false)
    menuButtonRef.current?.focus()
  }

  function handleNavigate(label: string) {
    setNotice(`${label} will be available in a future phase.`)
    closeMobileMenu()
  }

  return (
    <div className="flex min-h-dvh bg-shell-ivory text-primary">
      <Sidebar currentView={currentView} mobileOpen={mobileOpen} onClose={closeMobileMenu} onNavigate={handleNavigate} onViewChange={(view) => {
        onViewChange(view)
        setNotice('')
        closeMobileMenu()
      }} firstItemRef={firstItemRef} />
      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <AppHeader onMenuClick={openMobileMenu} menuButtonRef={menuButtonRef} mobileOpen={mobileOpen} />
        <main className="min-w-0 flex-1 overflow-x-clip bg-shell-ivory">
          {notice && (
            <div role="status" className="mx-4 mt-4 rounded-control border border-line border-l-4 border-l-soft-lime bg-shell-white px-4 py-3 text-sm text-primary sm:mx-7 lg:mx-9">
              {notice}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  )
}
