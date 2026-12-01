import { advanceOrderStatuses } from "./orderAutomation"

// Background timer started from instrumentation.ts. Checks for due orders every
// ORDER_AUTOMATION_INTERVAL_SECONDS (default 20) while the server is running.
export function startOrderAutomation() {
  const g = globalThis as any
  if (g.__orderAutomationTimer) return

  const every = Math.max(5, Number(process.env.ORDER_AUTOMATION_INTERVAL_SECONDS) || 20) * 1000
  const tick = async () => {
    const changes = await advanceOrderStatuses({ force: true })
    if (changes.length) {
      console.log(`[order automation] ${changes.map((c) => `#${c.id.slice(-8).toUpperCase()} -> ${c.to}`).join(", ")}`)
    }
  }
  g.__orderAutomationTimer = setInterval(tick, every)
  setTimeout(tick, 3000)
  console.log(`[order automation] started, checking every ${every / 1000}s`)
}
