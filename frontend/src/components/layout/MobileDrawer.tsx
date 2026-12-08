import { useEffect, useRef, type ReactNode } from 'react'

type DrawerProps = { open: boolean; onClose: () => void; children: ReactNode }

export function MobileDrawer({ open, onClose, children }: DrawerProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog || !open) return

    const desktop = window.matchMedia('(min-width: 64rem)')
    const onResize = () => { if (desktop.matches) onClose() }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.showModal()
    dialog.querySelector('button')?.focus()
    desktop.addEventListener('change', onResize)
    return () => {
      desktop.removeEventListener('change', onResize)
      dialog.close()
      document.body.style.overflow = previousOverflow
      document.getElementById(desktop.matches ? 'desktop-nav-toggle' : 'mobile-nav-toggle')?.focus()
    }
  }, [open, onClose])

  return (
    <dialog ref={ref} id="mobile-navigation" aria-label="Workspace navigation"
      className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-brand p-0 backdrop:bg-brand/60"
      onCancel={event => { event.preventDefault(); onClose() }}
      onClick={event => {
        if (event.target !== event.currentTarget) return
        const bounds = event.currentTarget.getBoundingClientRect()
        if (event.clientX >= bounds.right || event.clientX < bounds.left) onClose()
      }}
      onKeyDown={event => {
        if (event.key !== 'Tab') return
        const controls = event.currentTarget.querySelectorAll<HTMLElement>('button, a[href]')
        const first = controls[0]
        const last = controls[controls.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }}>
      {children}
    </dialog>
  )
}
