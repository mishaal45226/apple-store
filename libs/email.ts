import fs from "fs"
import path from "path"
import nodemailer from "nodemailer"
import prisma from "@/libs/prismadb"
import { paymentLabel, paymentStatusText } from "@/utils/payments"
import { readAutomationConfig } from "@/utils/orderStatus"

/*
  Order confirmation email.

  Sending through Gmail (set these in .env):
    GMAIL_USER=yourstore@gmail.com
    GMAIL_APP_PASSWORD=abcd efgh ijkl mnop   <- a 16-character Google "App password", NOT your normal password
                                                (Google Account > Security > 2-Step Verification > App passwords)
  Optional:
    EMAIL_FROM_NAME=SmartTech
    NEXT_PUBLIC_SITE_URL=https://your-site.com   (used for the "Track your order" button)
    SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS  to use another mail provider instead of Gmail

  If no mail settings are found, nothing is sent: during development the email is saved to
  .email-previews/<order>.html so you can open it in the browser and see exactly what customers get.
*/

type MailUser = { name?: string | null; email?: string | null }

const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXTAUTH_URL || "http://localhost:3000").replace(/\/$/, "")

const rs = (n: number) => `Rs ${Math.round(n).toLocaleString("en-US")}`

const esc = (s: any) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string))

let cachedTransport: nodemailer.Transporter | null | undefined

function getTransport() {
  if (cachedTransport !== undefined) return cachedTransport
  const gmailUser = process.env.GMAIL_USER?.trim()
  const gmailPass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "")
  if (gmailUser && gmailPass) {
    cachedTransport = nodemailer.createTransport({ service: "gmail", auth: { user: gmailUser, pass: gmailPass } })
  } else if (process.env.SMTP_HOST) {
    const port = Number(process.env.SMTP_PORT || 587)
    cachedTransport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    })
  } else {
    cachedTransport = null
  }
  return cachedTransport
}

// Product photos are attached inline (cid:) so they show in Gmail even when the site runs on localhost.
function imageAttachment(src: string | undefined, cid: string) {
  if (!src) return null
  try {
    if (src.startsWith("data:image/")) return { filename: `${cid}.jpg`, path: src, cid }
    if (src.startsWith("/")) {
      const file = path.join(process.cwd(), "public", src.split("?")[0])
      if (fs.existsSync(file) && fs.statSync(file).size < 1_500_000) return { filename: path.basename(file), path: file, cid }
      return null
    }
    if (/^https?:\/\//.test(src)) return { filename: `${cid}.jpg`, path: src, cid }
  } catch {}
  return null
}

export function buildOrderEmail(order: any, user: MailUser, opts: { inlineImages?: boolean } = {}) {
  const inline = opts.inlineImages !== false
  const number = order.id.slice(-8).toUpperCase()
  const firstName = (order.contactName || user.name || "").split(" ")[0] || "there"
  const total = order.amount / 100
  const items: any[] = order.products || []
  // shown in Pakistan time even when the server runs in another timezone (change with STORE_TIMEZONE)
  const placed = new Date(order.createDate).toLocaleString("en-GB", {
    day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true,
    timeZone: process.env.STORE_TIMEZONE || "Asia/Karachi",
  })
  const trackUrl = `${siteUrl()}/order/${order.id}`
  const a = order.address || {}
  const address = [a.line1, a.line2, a.city, a.state, a.postal_code, a.country].filter(Boolean).map(esc).join(", ")
  const cfg = readAutomationConfig()

  const attachments: any[] = []
  const rows = items.map((item, i) => {
    let img = ""
    const src = item.selectedImg?.image
    if (inline) {
      const att = imageAttachment(src, `item${i}@smarttech`)
      if (att) { attachments.push(att); img = `cid:${att.cid}` }
    } else if (src) {
      img = src
    }
    return `
      <tr>
        <td style="padding:14px 0;border-bottom:1px solid #ece9f3;width:76px;vertical-align:top">
          ${img ? `<img src="${esc(img)}" width="64" height="64" alt="" style="display:block;width:64px;height:64px;object-fit:contain;border-radius:12px;background:#f3f2f7">` : ""}
        </td>
        <td style="padding:14px 12px;border-bottom:1px solid #ece9f3;vertical-align:top">
          <div style="font-weight:700;color:#1d1530;font-size:15px">${esc(item.name)}</div>
          <div style="color:#5d586b;font-size:13px;margin-top:3px">${item.selectedImg?.color ? `Colour: ${esc(item.selectedImg.color)}<br>` : ""}Quantity: ${item.quantity}</div>
        </td>
        <td style="padding:14px 0;border-bottom:1px solid #ece9f3;text-align:right;vertical-align:top;font-weight:700;color:#1d1530;white-space:nowrap">${rs(item.price * item.quantity)}</td>
      </tr>`
  }).join("")

  const steps = [
    { title: "Order placed", text: placed, done: true },
    { title: "Dispatched", text: cfg.enabled ? "We pack and hand it to the courier" : "We will let you know", done: false },
    { title: "Delivered", text: order.paymentMethod === "cod" ? `Pay ${rs(total)} in cash at your door` : "Usually within 2–4 days", done: false },
  ]

  const html = `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Order #${number} confirmed</title></head>
<body style="margin:0;padding:0;background:#f3f2f7;font-family:Manrope,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1d1530">
  <div style="display:none;max-height:0;overflow:hidden">Thanks ${esc(firstName)}! Order #${number} for ${rs(total)} is confirmed.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f2f7;padding:28px 12px">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px">
        <tr><td style="background:#1d1530;border-radius:24px 24px 0 0;padding:26px 32px">
          <table role="presentation" width="100%"><tr>
            <td style="color:#ffffff;font-size:22px;font-weight:800;letter-spacing:-0.5px">
              <span style="display:inline-block;width:12px;height:12px;background:#6b46ff;border-radius:3px;margin-right:8px"></span>SmartTech
            </td>
            <td style="text-align:right;color:#cdc1ff;font-size:13px;font-weight:600">Order #${number}</td>
          </tr></table>
        </td></tr>
        <tr><td style="background:#ffffff;padding:34px 32px 8px">
          <div style="display:inline-block;background:#e3f5ec;color:#138a5e;font-size:13px;font-weight:700;padding:6px 12px;border-radius:999px">&#10003; Order confirmed</div>
          <h1 style="margin:16px 0 8px;font-size:28px;line-height:1.15;letter-spacing:-0.6px;color:#1d1530">Thanks for your order, ${esc(firstName)}!</h1>
          <p style="margin:0;color:#5d586b;font-size:15px;line-height:1.6">We have received your order and started preparing it. You can follow every step on your order page; the status updates automatically.</p>
          <table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 8px"><tr><td style="background:#6b46ff;border-radius:999px">
            <a href="${esc(trackUrl)}" style="display:inline-block;padding:14px 26px;color:#ffffff;font-weight:700;font-size:15px;text-decoration:none">Track your order</a>
          </td></tr></table>
        </td></tr>

        <tr><td style="background:#ffffff;padding:16px 32px 4px">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f2f7;border-radius:16px">
            <tr>
              <td style="padding:16px 18px;width:50%;vertical-align:top">
                <div style="color:#8c879a;font-size:12px;font-weight:700">Order date</div>
                <div style="font-size:14px;font-weight:700;margin-top:4px">${esc(placed)}</div>
              </td>
              <td style="padding:16px 18px;vertical-align:top">
                <div style="color:#8c879a;font-size:12px;font-weight:700">Payment</div>
                <div style="font-size:14px;font-weight:700;margin-top:4px">${esc(paymentLabel(order.paymentMethod))}</div>
                <div style="font-size:13px;color:#5d586b">${esc(paymentStatusText(order))}</div>
              </td>
            </tr>
          </table>
        </td></tr>

        <tr><td style="background:#ffffff;padding:20px 32px 0">
          <h2 style="margin:0 0 4px;font-size:18px;color:#1d1530">Your items</h2>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px">
            <tr><td style="padding:4px 0;color:#5d586b;font-size:14px">Subtotal</td><td style="padding:4px 0;text-align:right;font-size:14px">${rs(total)}</td></tr>
            <tr><td style="padding:4px 0;color:#5d586b;font-size:14px">Delivery</td><td style="padding:4px 0;text-align:right;font-size:14px;color:#138a5e;font-weight:700">Free</td></tr>
            <tr><td style="padding:12px 0 4px;font-size:17px;font-weight:800;border-top:1px solid #ece9f3">Total</td><td style="padding:12px 0 4px;text-align:right;font-size:20px;font-weight:800;border-top:1px solid #ece9f3">${rs(total)}</td></tr>
          </table>
        </td></tr>

        <tr><td style="background:#ffffff;padding:24px 32px 0">
          <h2 style="margin:0 0 10px;font-size:18px;color:#1d1530">Delivering to</h2>
          <p style="margin:0;color:#1d1530;font-size:14px;line-height:1.6"><strong>${esc(order.contactName || user.name || "")}</strong>${order.contactPhone ? ` &middot; ${esc(order.contactPhone)}` : ""}<br>${address}</p>
        </td></tr>

        <tr><td style="background:#ffffff;padding:24px 32px 30px">
          <h2 style="margin:0 0 12px;font-size:18px;color:#1d1530">What happens next</h2>
          ${steps.map((s, i) => `
          <table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom:10px"><tr>
            <td style="vertical-align:top;padding-right:12px"><div style="width:26px;height:26px;border-radius:999px;text-align:center;line-height:26px;font-size:13px;font-weight:800;${s.done ? "background:#6b46ff;color:#fff" : "background:#e9e7f0;color:#5d586b"}">${s.done ? "&#10003;" : i + 1}</div></td>
            <td style="vertical-align:top"><div style="font-weight:700;font-size:14px">${s.title}</div><div style="color:#5d586b;font-size:13px">${esc(s.text)}</div></td>
          </tr></table>`).join("")}
        </td></tr>

        <tr><td style="background:#1d1530;border-radius:0 0 24px 24px;padding:22px 32px;color:#bdb6cf;font-size:12px;line-height:1.6">
          You are receiving this email because you placed an order at SmartTech with ${esc(user.email || "")}.<br>
          Free delivery across Pakistan. Genuine Apple products. Prices in Pakistani Rupees.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`

  const text = [
    `Thanks for your order, ${firstName}!`,
    `Order #${number} placed on ${placed}`,
    "",
    ...items.map((i) => `- ${i.name}${i.selectedImg?.color ? ` (${i.selectedImg.color})` : ""} x${i.quantity}: ${rs(i.price * i.quantity)}`),
    "",
    `Total: ${rs(total)} (free delivery)`,
    `Payment: ${paymentLabel(order.paymentMethod)} - ${paymentStatusText(order)}`,
    `Delivering to: ${[a.line1, a.line2, a.city, a.state, a.country].filter(Boolean).join(", ")}`,
    "",
    `Track your order: ${trackUrl}`,
  ].join("\n")

  return { subject: `Order confirmed: #${number} – SmartTech`, html, text, attachments }
}

/**
 * Sends the confirmation once per order. Never throws: a mail problem must not break checkout.
 * Returns { sent: true } when the email went out.
 */
export async function sendOrderConfirmation(orderId: string, user: MailUser): Promise<{ sent: boolean; to?: string; preview?: string; error?: string }> {
  try {
    const order: any = await prisma.order.findUnique({ where: { id: orderId } })
    if (!order) return { sent: false, error: "order not found" }
    if (order.confirmationEmailSentAt) return { sent: true, to: user.email || undefined }
    if (!user.email) return { sent: false, error: "no email address on the account" }

    const mail = buildOrderEmail(order, user)
    const transport = getTransport()

    if (!transport) {
      if (process.env.NODE_ENV !== "production") {
        const dir = path.join(process.cwd(), ".email-previews")
        fs.mkdirSync(dir, { recursive: true })
        // preview file uses normal image URLs instead of inline attachments
        const preview = buildOrderEmail(order, user, { inlineImages: false })
        const file = path.join(dir, `order-${order.id.slice(-8).toUpperCase()}.html`)
        fs.writeFileSync(file, preview.html.replace(/src="\/(images|placeholder)/g, `src="${siteUrl()}/$1`))
        console.warn(`[email] GMAIL_USER / GMAIL_APP_PASSWORD not set - confirmation for ${user.email} saved to ${file}`)
        return { sent: false, preview: file, error: "email not configured" }
      }
      console.warn("[email] GMAIL_USER / GMAIL_APP_PASSWORD not set - order confirmation not sent")
      return { sent: false, error: "email not configured" }
    }

    const fromAddress = process.env.GMAIL_USER || process.env.SMTP_USER || "no-reply@smarttech.pk"
    await transport.sendMail({
      from: { name: process.env.EMAIL_FROM_NAME || "SmartTech", address: fromAddress },
      to: user.name ? { name: user.name, address: user.email } : user.email,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
      attachments: mail.attachments,
    })
    await prisma.order.update({ where: { id: order.id }, data: { confirmationEmailSentAt: new Date() } })
    return { sent: true, to: user.email }
  } catch (e: any) {
    console.error("[email] could not send order confirmation:", e?.message || e)
    return { sent: false, error: e?.message || "send failed" }
  }
}
