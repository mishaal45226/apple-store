"use client"

import { useEffect, useRef } from "react"

interface Props {
  open: boolean
  title: string
  text: string
  confirmLabel: string
  busy?: boolean
  onConfirm: () => void
  onCancel: () => void
}

// Asks before destructive actions (HCI: error prevention). Escape or clicking outside cancels;
// focus starts on the safe choice.
const ConfirmDialog = ({ open, title, text, confirmLabel, busy, onConfirm, onCancel }: Props) => {
  const cancelRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    cancelRef.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onCancel() }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, onCancel])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4 backdrop-blur-sm" onMouseDown={onCancel}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-text"
        className="w-full max-w-md animate-pop-in rounded-panel bg-white p-7 shadow-pop" onMouseDown={(e) => e.stopPropagation()}>
        <h2 id="confirm-title" className="font-display text-2xl font-bold">{title}</h2>
        <p id="confirm-text" className="mt-2 text-ink-muted">{text}</p>
        <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button ref={cancelRef} type="button" className="btn-outline" onClick={onCancel} disabled={busy}>Cancel</button>
          <button type="button" className="btn-danger" onClick={onConfirm} disabled={busy}>{busy ? "Working…" : confirmLabel}</button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog
