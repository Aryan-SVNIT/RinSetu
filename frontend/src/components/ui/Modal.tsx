import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Button } from './Button'

type ModalProps = { open: boolean; title: string; onClose: () => void; children: ReactNode }

export function Modal({ open, title, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!open || !dialog) return
    const opener = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.showModal()
    dialog.querySelector('button')?.focus()
    return () => {
      dialog.close()
      document.body.style.overflow = overflow
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [open])

  return (
    <dialog ref={ref} aria-labelledby={titleId}
      className="fixed inset-0 m-auto max-h-[85dvh] w-[min(28rem,90vw)] overflow-y-auto rounded-panel border border-line bg-surface p-5 text-primary backdrop:bg-brand/55"
      onCancel={event => { event.preventDefault(); onClose() }}
      onClick={event => {
        if (event.target !== event.currentTarget) return
        const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect()
        if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) onClose()
      }}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id={titleId}>{title}</h2>
        <Button variant="secondary" onClick={onClose}>Close</Button>
      </div>
      {children}
    </dialog>
  )
}
