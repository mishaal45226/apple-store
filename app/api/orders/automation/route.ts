import { NextResponse } from "next/server"
import { getCurrentUser } from "@/actions/getCurrentUser"
import { advanceOrderStatuses } from "@/libs/orderAutomation"
import { readAutomationConfig } from "@/utils/orderStatus"

export const dynamic = "force-dynamic"

// Admin dashboard polls this every few seconds: it moves due orders forward and
// tells the page what changed so it can show a notification.
export async function POST() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Please log in" }, { status: 401 })
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Admins only" }, { status: 403 })

  const changes = await advanceOrderStatuses({ force: true })
  return NextResponse.json({ changes, config: readAutomationConfig(), checkedAt: new Date().toISOString() })
}

// For an external scheduler (e.g. Vercel Cron or cron-job.org) when the site runs on serverless
// hosting, where the background timer in instrumentation.ts cannot stay alive.
// Call:  GET /api/orders/automation?key=<CRON_SECRET>   or with header  Authorization: Bearer <CRON_SECRET>
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  const url = new URL(request.url)
  const given = url.searchParams.get("key") || request.headers.get("authorization")?.replace(/^Bearer\s+/i, "")
  if (!secret || given !== secret) {
    return NextResponse.json({ error: "Not allowed" }, { status: 401 })
  }
  const changes = await advanceOrderStatuses({ force: true })
  return NextResponse.json({ ok: true, changes })
}
