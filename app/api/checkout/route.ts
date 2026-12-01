import { NextResponse } from "next/server"
import { randomUUID } from "crypto"
import prisma from "@/libs/prismadb"
import { getCurrentUser } from "@/actions/getCurrentUser"
import { CheckoutError, buildItems, parseDelivery } from "@/libs/checkout"
import { isPaymentMethod, isWallet, maskNumber, normalizePkMobile } from "@/utils/payments"
import { sendOrderConfirmation } from "@/libs/email"

// Creates the order for every payment method (card, EasyPaisa, JazzCash, cash on delivery).
// Card payments are a DEMO: no card data is received and no payment provider is called.
export async function POST(request: Request) {
  const currentUser = await getCurrentUser()
  if (!currentUser) {
    return NextResponse.json({ error: "Please log in first" }, { status: 401 })
  }

  try {
    const body = await request.json()
    const method = body?.method
    if (!isPaymentMethod(method)) throw new CheckoutError("Please choose a payment method")

    const { items, totalPkr } = await buildItems(body.items)
    const delivery = parseDelivery(body)

    if (method !== "card" && delivery.countryCode !== "PK") {
      throw new CheckoutError("EasyPaisa, JazzCash and Cash on Delivery are only available for addresses in Pakistan")
    }

    let walletNumber: string | undefined
    if (isWallet(method)) {
      const n = normalizePkMobile(String(body.walletNumber || ""))
      if (!n) throw new CheckoutError("Please enter a valid Pakistani mobile number, e.g. 0300 1234567")
      walletNumber = maskNumber(n)

      // "demo" (default): the approval step is simulated, no real money moves.
      // "live": a real EasyPaisa / JazzCash merchant integration must be added here.
      if (process.env.WALLET_PAYMENT_MODE === "live") {
        throw new CheckoutError("Live wallet payments are not configured yet. Please choose another method.", 501)
      }
    }

    // remove this customer's earlier unpaid card / wallet attempts from the last 24h
    await prisma.order.deleteMany({
      where: {
        userId: currentUser.id,
        status: "pending",
        paymentMethod: { in: ["card", "easypaisa", "jazzcash"] },
        createDate: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
    })

    const baseData: any = {
      userId: currentUser.id,
      amount: Math.round(totalPkr * 100), // paisa
      currency: "pkr",
      status: "pending",
      deliveryStatus: "pending",
      products: items,
      address: delivery.address,
      contactName: delivery.contactName,
      contactPhone: delivery.contactPhone,
      paymentMethod: method,
      walletNumber,
    }

    const order = await prisma.order.create({
      data: { ...baseData, autoStatus: true, paymentIntentId: `${method}_${randomUUID()}` },
    })

    // Cash on delivery is placed right away, so the confirmation email goes out now.
    // Card and wallet orders get their email after the payment is confirmed (api/checkout/confirm).
    let email: { sent: boolean; to?: string } | undefined
    if (method === "cod") {
      email = await sendOrderConfirmation(order.id, currentUser)
    }
    return NextResponse.json({
      orderId: order.id,
      demo: method === "card" || isWallet(method) ? true : undefined,
      emailSent: email?.sent,
      emailTo: email?.sent ? email.to : undefined,
    })
  } catch (e: any) {
    if (e instanceof CheckoutError) {
      return NextResponse.json({ error: e.message }, { status: e.status })
    }
    console.error("checkout error:", e?.message || e)
    return NextResponse.json({ error: "Could not process your order. Please try again." }, { status: 500 })
  }
}
