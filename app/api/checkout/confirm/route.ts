import { NextResponse } from "next/server"
import prisma from "@/libs/prismadb"
import { getCurrentUser } from "@/actions/getCurrentUser"
import { isWallet } from "@/utils/payments"
import { sendOrderConfirmation } from "@/libs/email"

// Marks an order as paid after the payment really succeeded.
export async function POST(request: Request) {
  const currentUser = await getCurrentUser()
  if (!currentUser) {
    return NextResponse.json({ error: "Please log in first" }, { status: 401 })
  }

  try {
    const { orderId } = await request.json()
    if (!orderId || typeof orderId !== "string" || !/^[a-f0-9]{24}$/i.test(orderId)) {
      return NextResponse.json({ error: "Invalid order" }, { status: 400 })
    }

    const order = await prisma.order.findUnique({ where: { id: orderId } })
    if (!order || order.userId !== currentUser.id) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }
    if (order.status === "complete") {
      const email = await sendOrderConfirmation(order.id, currentUser)
      return NextResponse.json({ ok: true, emailSent: email.sent, emailTo: email.sent ? email.to : undefined })
    }

    if (order.paymentMethod === "card") {
      if (process.env.CARD_PAYMENT_MODE === "live") {
        // in live mode the payment provider must confirm the payment, not the browser
        return NextResponse.json({ error: "Card payments are not configured yet" }, { status: 501 })
      }
      // demo mode: the card payment is simulated, no money moves
    } else if (isWallet(order.paymentMethod)) {
      if (process.env.WALLET_PAYMENT_MODE === "live") {
        // in live mode the wallet provider's callback must confirm the payment, not the browser
        return NextResponse.json({ error: "Waiting for confirmation from your wallet" }, { status: 409 })
      }
      // demo mode: the approval is simulated
    } else {
      return NextResponse.json({ error: "This order is paid on delivery" }, { status: 400 })
    }

    await prisma.order.update({ where: { id: order.id }, data: { status: "complete", paidAt: new Date() } })

    // the order is now placed and paid: email the confirmation
    const email = await sendOrderConfirmation(order.id, currentUser)
    return NextResponse.json({ ok: true, emailSent: email.sent, emailTo: email.sent ? email.to : undefined })
  } catch (e: any) {
    console.error("confirm error:", e?.message || e)
    return NextResponse.json({ error: "Could not confirm the payment" }, { status: 500 })
  }
}
