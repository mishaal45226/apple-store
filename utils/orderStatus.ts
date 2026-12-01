// Shared order-status rules. Used by the server (automation) AND the browser (countdowns),
// so both always agree about what happens next and when.

export type AutomationConfig = {
  enabled: boolean
  dispatchAfterMin: number   // minutes after the order is placed/paid until it is marked Dispatched
  deliverAfterMin: number    // minutes after dispatch until it is marked Delivered
}

// Server only: read the timings from .env (defaults are short so you can demo it in class).
export const readAutomationConfig = (): AutomationConfig => {
  const num = (v: string | undefined, d: number) => {
    const n = Number(v)
    return Number.isFinite(n) && n >= 0 ? n : d
  }
  return {
    enabled: (process.env.ORDER_AUTOMATION || "on").toLowerCase() !== "off",
    dispatchAfterMin: num(process.env.ORDER_AUTO_DISPATCH_MINUTES, 2),
    deliverAfterMin: num(process.env.ORDER_AUTO_DELIVER_MINUTES, 3),
  }
}

type OrderLike = {
  status: string
  deliveryStatus?: string | null
  paymentMethod?: string | null
  createDate: Date | string
  paidAt?: Date | string | null
  dispatchedAt?: Date | string | null
  autoStatus?: boolean | null
}

const t = (d: Date | string | null | undefined) => (d ? new Date(d).getTime() : NaN)

// An order can leave the warehouse once it is paid, or straight away when it is cash on delivery.
export const isReadyToShip = (o: OrderLike) => o.status === "complete" || o.paymentMethod === "cod"

// What the automation will do next for this order, and at what time (ms). null = nothing planned.
export const plannedStep = (o: OrderLike, cfg: AutomationConfig): { next: "dispatched" | "delivered"; at: number } | null => {
  if (!cfg.enabled || o.autoStatus === false) return null
  const ds = o.deliveryStatus || "pending"
  if (ds === "pending") {
    if (!isReadyToShip(o)) return null
    const base = o.paymentMethod === "cod" ? t(o.createDate) : (t(o.paidAt) || t(o.createDate))
    return { next: "dispatched", at: (Number.isNaN(base) ? Date.now() : base) + cfg.dispatchAfterMin * 60000 }
  }
  if (ds === "dispatched") {
    const base = t(o.dispatchedAt) || t(o.createDate)
    return { next: "delivered", at: (Number.isNaN(base) ? Date.now() : base) + cfg.deliverAfterMin * 60000 }
  }
  return null
}

export const DELIVERY_LABEL: Record<string, string> = {
  pending: "Processing",
  dispatched: "Dispatched",
  delivered: "Delivered",
}

export const deliveryLabel = (s?: string | null) => DELIVERY_LABEL[s || "pending"] || "Processing"

// "in 1 min 20 s" / "any moment now"
export const countdownText = (ms: number) => {
  if (ms <= 0) return "any moment now"
  const s = Math.ceil(ms / 1000)
  if (s < 60) return `in ${s} s`
  const m = Math.floor(s / 60)
  if (m < 60) return `in ${m} min${s % 60 ? ` ${s % 60} s` : ""}`
  const h = Math.floor(m / 60)
  if (h < 48) return `in ${h} h ${m % 60} min`
  return `in ${Math.round(h / 24)} days`
}
