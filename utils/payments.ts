export type PaymentMethod = "easypaisa" | "jazzcash" | "card" | "cod"

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  easypaisa: "EasyPaisa",
  jazzcash: "JazzCash",
  card: "Credit / Debit Card",
  cod: "Cash on Delivery",
}

export const isPaymentMethod = (v: any): v is PaymentMethod =>
  v === "easypaisa" || v === "jazzcash" || v === "card" || v === "cod"

export const isWallet = (v?: string | null) => v === "easypaisa" || v === "jazzcash"

// Orders made before payment methods existed were all card orders.
export const paymentLabel = (method?: string | null) =>
  PAYMENT_LABELS[(method || "card") as PaymentMethod] ?? "Credit / Debit Card"

// Accepts 0300 1234567, 03001234567, +92 300 1234567, 923001234567 ... returns 03001234567
export const normalizePkMobile = (input: string): string | null => {
  const digits = (input || "").replace(/[\s-]/g, "")
  const m = digits.match(/^(?:\+92|0092|92|0)?(3\d{9})$/)
  return m ? "0" + m[1] : null
}

export const maskNumber = (n: string) => n.slice(0, 4) + "***" + n.slice(-3)

export const isValidContactPhone = (v: string) => /^\+?[0-9\s-]{7,20}$/.test((v || "").trim())

// "Paid", "Pay on delivery", "Awaiting approval" or "Payment pending"
export const paymentStatusText = (order: { status: string; paymentMethod?: string | null }) => {
  if (order.status === "complete") return "Paid"
  if (order.paymentMethod === "cod") return "Pay on delivery"
  if (isWallet(order.paymentMethod)) return "Awaiting approval"
  return "Payment pending"
}
