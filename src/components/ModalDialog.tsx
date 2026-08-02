import { createPortal } from 'react-dom'
import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react'
import './modal-dialog.css'

const focusableSelector = [
  'button:not([disabled])',
  '[href]',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

interface ModalDialogProps {
  open: boolean
  title: string
  children: ReactNode
  actions: ReactNode
  onClose: () => void
  returnFocusRef?: RefObject<HTMLElement | null>
  focusKey?: string | number
  tone?: 'default' | 'danger'
}

export function ModalDialog({
  open,
  title,
  children,
  actions,
  onClose,
  returnFocusRef,
  focusKey = 'default',
  tone = 'default',
}: ModalDialogProps) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return

    previousFocusRef.current = returnFocusRef?.current ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
        return
      }

      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(focusableSelector))
      if (focusable.length === 0) {
        event.preventDefault()
        dialogRef.current.focus()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      window.requestAnimationFrame(() => previousFocusRef.current?.focus())
    }
  }, [open, returnFocusRef])

  useEffect(() => {
    if (!open) return
    window.requestAnimationFrame(() => {
      const preferred = dialogRef.current?.querySelector<HTMLElement>('[data-autofocus]')
      const first = dialogRef.current?.querySelector<HTMLElement>(focusableSelector)
      ;(preferred ?? first ?? dialogRef.current)?.focus()
    })
  }, [focusKey, open])

  if (!open) return null

  return createPortal(
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section
        ref={dialogRef}
        className={`modal-dialog modal-dialog--${tone}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <header className="modal-dialog__header">
          <h2 id={titleId}>{title}</h2>
        </header>
        <div className="modal-dialog__body">{children}</div>
        <footer className="modal-dialog__actions">{actions}</footer>
      </section>
    </div>,
    document.body,
  )
}
