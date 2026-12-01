"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { MdOutlineHome, MdOutlineLocalShipping } from "react-icons/md"
import { AutomationConfig, countdownText, plannedStep } from "@/utils/orderStatus"

type Row = {
  id: string; customer: string; status: string; deliveryStatus?: string | null; paymentMethod?: string | null
  createDate: string | Date; paidAt?: string | Date | null; dispatchedAt?: string | Date | null; autoStatus?: boolean | null
}

// The next automatic status changes, with live countdowns (HCI: the system tells you what it will do).
const UpcomingUpdates = ({ orders, config }: { orders: Row[]; config: AutomationConfig }) => {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])

  const rows = orders
    .map((o) => ({ o, step: plannedStep(o, config) }))
    .filter((r) => r.step)
    .sort((a, b) => a.step!.at - b.step!.at)
    .slice(0, 6)

  if (!config.enabled) return <p className="text-sm text-ink-muted">Automatic updates are switched off in the server settings (ORDER_AUTOMATION=off).</p>
  if (!rows.length) return <p className="rounded-field bg-mist p-4 text-sm text-ink-muted">Nothing scheduled. New paid or cash-on-delivery orders will appear here.</p>

  return (
    <ul className="flex flex-col gap-2">
      {rows.map(({ o, step }) => {
        const Icon = step!.next === "dispatched" ? MdOutlineLocalShipping : MdOutlineHome
        return (
          <li key={o.id}>
            <Link href={`/order/${o.id}`} className="flex items-center gap-3 rounded-field p-2.5 transition hover:bg-mist">
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${step!.next === "dispatched" ? "bg-info-soft text-info" : "bg-ok-soft text-ok"}`}><Icon size={18}/></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{step!.next === "dispatched" ? "Dispatch" : "Delivery"} #{o.id.slice(-8).toUpperCase()}</p>
                <p className="truncate text-xs text-ink-muted">{o.customer}</p>
              </div>
              <span suppressHydrationWarning className="tabular shrink-0 whitespace-nowrap text-xs font-bold text-volt">{countdownText(step!.at - now)}</span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export default UpcomingUpdates
