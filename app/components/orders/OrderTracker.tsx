"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import moment from "moment"
import { MdCheck, MdOutlineInventory2, MdOutlineLocalShipping, MdOutlineHome } from "react-icons/md"
import { AutomationConfig, countdownText, isReadyToShip, plannedStep } from "@/utils/orderStatus"

type TrackOrder = {
  status: string
  deliveryStatus?: string | null
  paymentMethod?: string | null
  createDate: Date | string
  paidAt?: Date | string | null
  dispatchedAt?: Date | string | null
  deliveredAt?: Date | string | null
  autoStatus?: boolean | null
}

interface Props {
  order: TrackOrder
  config: AutomationConfig
  compact?: boolean
}

// Live delivery tracker: Placed -> Dispatched -> Delivered.
// Shows when each step happened, counts down to the next one, and refreshes the page
// when a step is due, so the customer never has to reload (HCI: visibility of system status).
const OrderTracker = ({ order, config, compact }: Props) => {
  const router = useRouter()
  const [now, setNow] = useState(() => Date.now())
  const refreshedFor = useRef<number | null>(null)
  const ds = order.deliveryStatus || "pending"
  const step = plannedStep(order, config)

  useEffect(() => {
    if (ds === "delivered") return
    const t = setInterval(() => setNow(Date.now()), 1000)
    // also refresh every 20 s in case the admin changed something
    const r = setInterval(() => router.refresh(), 20000)
    return () => { clearInterval(t); clearInterval(r) }
  }, [ds, router])

  useEffect(() => {
    if (step && now >= step.at + 1500 && refreshedFor.current !== step.at) {
      refreshedFor.current = step.at
      router.refresh()
    }
  }, [now, step, router])

  const index = ds === "delivered" ? 2 : ds === "dispatched" ? 1 : 0
  const fmt = (d?: Date | string | null) => (d ? moment(d).format("D MMM, h:mm A") : "")

  const waitingPayment = ds === "pending" && !isReadyToShip(order)
  const etaFor = (target: "dispatched" | "delivered") => {
    if (step && step.next === target) return `Expected ${countdownText(step.at - now)}`
    if (target === "delivered" && step?.next === "dispatched") {
      return `Expected ${countdownText(step.at + config.deliverAfterMin * 60000 - now)}`
    }
    return ""
  }

  const steps = [
    { key: "placed", title: "Order placed", icon: MdOutlineInventory2, done: true, text: fmt(order.createDate) },
    {
      key: "dispatched", title: "Dispatched", icon: MdOutlineLocalShipping, done: index >= 1,
      text: index >= 1 ? fmt(order.dispatchedAt) || "Handed to the courier" : waitingPayment ? "Waiting for payment" : etaFor("dispatched") || "Being packed",
    },
    {
      key: "delivered", title: "Delivered", icon: MdOutlineHome, done: index >= 2,
      text: index >= 2 ? fmt(order.deliveredAt) || "Delivered" : etaFor("delivered") || (order.paymentMethod === "cod" ? "Pay in cash at your door" : "On its way soon"),
    },
  ]

  return (
    <ol className={`relative grid grid-cols-3 ${compact ? "gap-2" : "gap-3"}`} aria-label="Delivery progress">
      {/* progress line */}
      <span className={`absolute left-[16.66%] right-[16.66%] ${compact ? "top-4" : "top-5"} h-[3px] rounded-full bg-mist-deep`} aria-hidden="true">
        <span className="block h-full rounded-full bg-volt transition-all duration-700" style={{ width: `${index * 50}%` }}/>
      </span>
      {steps.map((s, i) => {
        const Icon = s.icon
        const current = i === index + 1 && ds !== "delivered"
        return (
          <li key={s.key} className="relative z-10 flex flex-col items-center text-center" aria-current={current ? "step" : undefined}>
            <span className={`grid place-items-center rounded-full border-4 border-white transition
              ${compact ? "h-8 w-8" : "h-10 w-10"}
              ${s.done ? "bg-volt text-white" : current ? "bg-white text-volt ring-2 ring-volt" : "bg-mist-deep text-ink-faint"}`}>
              {s.done ? <MdCheck size={compact ? 16 : 20}/> : <Icon size={compact ? 15 : 19}/>}
            </span>
            <span className={`mt-2 font-bold ${compact ? "text-xs" : "text-sm"} ${s.done || current ? "text-ink" : "text-ink-muted"}`}>{s.title}</span>
            <span suppressHydrationWarning className={`mt-0.5 ${compact ? "text-[11px]" : "text-xs"} ${current && s.text.startsWith("Expected") ? "font-semibold text-volt" : "text-ink-muted"}`}>{s.text}</span>
          </li>
        )
      })}
    </ol>
  )
}

export default OrderTracker
