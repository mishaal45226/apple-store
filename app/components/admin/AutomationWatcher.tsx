"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import axios from "axios"
import toast from "react-hot-toast"
import { MdAutorenew, MdPauseCircleOutline } from "react-icons/md"
import { AutomationConfig } from "@/utils/orderStatus"

const POLL_MS = 10000

// Asks the server every 10 s to move due orders forward. When something changes it shows a
// notification and refreshes the page data, so the admin sees statuses change live.
const AutomationWatcher = ({ config }: { config: AutomationConfig }) => {
  const router = useRouter()
  const [checkedAt, setCheckedAt] = useState<number | null>(null)
  const [now, setNow] = useState(Date.now())
  const busy = useRef(false)

  useEffect(() => {
    if (!config.enabled) return
    let alive = true
    const check = async () => {
      if (busy.current || document.hidden) return
      busy.current = true
      try {
        const res = await axios.post("/api/orders/automation")
        if (!alive) return
        setCheckedAt(Date.now())
        const changes: any[] = res.data?.changes || []
        if (changes.length) {
          changes.forEach((c) => {
            const no = "#" + String(c.id).slice(-8).toUpperCase()
            toast.success(c.to === "delivered" ? `Order ${no} delivered${c.paid ? " and marked paid" : ""}` : `Order ${no} dispatched`, { id: `${c.id}-${c.to}` })
          })
          router.refresh()
        }
      } catch {}
      busy.current = false
    }
    check()
    const p = setInterval(check, POLL_MS)
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => { alive = false; clearInterval(p); clearInterval(t) }
  }, [config.enabled, router])

  if (!config.enabled) {
    return (
      <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-sm font-semibold text-ink-muted ring-1 ring-line">
        <MdPauseCircleOutline size={18}/> Automatic status updates are off
      </span>
    )
  }

  const ago = checkedAt ? Math.max(0, Math.round((now - checkedAt) / 1000)) : null
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-sm font-semibold ring-1 ring-line" title={`Paid or cash-on-delivery orders are dispatched after ${config.dispatchAfterMin} min and delivered ${config.deliverAfterMin} min later`}>
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-60"/>
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-ok"/>
      </span>
      Auto-updates on
      <span className="flex items-center gap-1 font-medium text-ink-muted"><MdAutorenew size={15} aria-hidden="true"/>{ago === null ? "checking…" : ago < 2 ? "just checked" : `checked ${ago}s ago`}</span>
    </span>
  )
}

export default AutomationWatcher
