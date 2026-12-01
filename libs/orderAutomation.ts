import prisma from "@/libs/prismadb"
import { plannedStep, readAutomationConfig } from "@/utils/orderStatus"

export type StatusChange = {
  id: string
  from: string
  to: "dispatched" | "delivered"
  at: string
  paid?: boolean
}

let lastRun = 0
let running: Promise<StatusChange[]> | null = null

/**
 * Moves orders forward automatically:
 *   Processing  --(ORDER_AUTO_DISPATCH_MINUTES after it is paid / placed for COD)-->  Dispatched
 *   Dispatched  --(ORDER_AUTO_DELIVER_MINUTES after dispatch)-->                      Delivered
 * Cash on delivery orders are also marked Paid when they are delivered.
 * Orders the admin paused (autoStatus = false) are left alone.
 *
 * It is safe to call this often and from many places: it is throttled and only updates
 * orders whose time has come. It runs from:
 *   - the background job in instrumentation.ts (every 20 seconds while the server runs)
 *   - the admin Manage Orders page (polls /api/orders/automation)
 *   - every page that shows orders, right before reading them
 *   - GET /api/orders/automation?key=CRON_SECRET for an external scheduler on serverless hosting
 */
export async function advanceOrderStatuses(opts: { force?: boolean } = {}): Promise<StatusChange[]> {
  const cfg = readAutomationConfig()
  if (!cfg.enabled) return []
  if (running) return running
  if (!opts.force && Date.now() - lastRun < 4000) return []

  running = (async () => {
    lastRun = Date.now()
    const changes: StatusChange[] = []
    try {
      const since = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
      const orders = await prisma.order.findMany({
        where: { createDate: { gte: since } },
        select: {
          id: true, status: true, deliveryStatus: true, paymentMethod: true,
          createDate: true, paidAt: true, dispatchedAt: true, autoStatus: true,
        },
      })

      const now = Date.now()
      for (const original of orders) {
        // filter here (not in the query) so older orders without the new fields are handled too
        if ((original.deliveryStatus || "pending") === "delivered") continue
        const cur: any = { ...original }
        const data: any = {}
        let step = plannedStep(cur, cfg)
        // a server that was off for a while may need to do two steps at once
        while (step && step.at <= now) {
          const at = new Date(step.at)
          const change: StatusChange = { id: cur.id, from: cur.deliveryStatus || "pending", to: step.next, at: at.toISOString() }
          data.deliveryStatus = step.next
          if (step.next === "dispatched") {
            data.dispatchedAt = at
          } else {
            data.deliveredAt = at
            if (cur.paymentMethod === "cod" && cur.status !== "complete") {
              data.status = "complete"
              data.paidAt = at
              change.paid = true
            }
          }
          Object.assign(cur, data)
          changes.push(change)
          step = plannedStep(cur, cfg)
        }
        if (Object.keys(data).length) {
          await prisma.order.update({ where: { id: cur.id }, data })
        }
      }
    } catch (e: any) {
      console.error("order automation error:", e?.message || e)
    }
    return changes
  })()

  try {
    return await running
  } finally {
    running = null
  }
}
