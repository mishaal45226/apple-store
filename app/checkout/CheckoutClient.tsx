"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import axios from "axios"
import toast from "react-hot-toast"
import { FaCreditCard, FaMobileAlt, FaMoneyBillWave } from "react-icons/fa"
import { MdArrowBack, MdCheck, MdErrorOutline, MdLockOutline } from "react-icons/md"
import { useCart } from "@/hooks/useCart"
import { SafeUser } from "@/types"
import { formatMoney } from "@/utils/currency"
import { PAYMENT_LABELS, PaymentMethod, isValidContactPhone, normalizePkMobile } from "@/utils/payments"
import Price from "../components/Price"
import AddressFields, { AddressErrors, AddressValues, emptyAddress } from "./AddressFields"
import CardPayForm from "./CheckoutForm"

type Step = "details" | "wallet" | "approve" | "card"
type Errors = AddressErrors & { fullname?: string; phone?: string }

const errorMessage = (e: any) => e?.response?.data?.error || "Your order couldn't be sent. Check your connection and try again."

interface CheckoutClientProps {
  currentUser: SafeUser
}

const CheckoutClient: React.FC<CheckoutClientProps> = ({ currentUser }) => {
  const router = useRouter()
  const { cartProducts, cartTotalAmount, cartTotalQty, handleClearCart, handleSetPaymentIntent } = useCart()

  const [step, setStep] = useState<Step>("details")
  const [method, setMethod] = useState<PaymentMethod>("cod")
  const [contactName, setContactName] = useState(currentUser.name || "")
  const [contactPhone, setContactPhone] = useState("")
  const [address, setAddress] = useState<AddressValues>(emptyAddress)
  const [walletNumber, setWalletNumber] = useState("")
  const [walletError, setWalletError] = useState<string | null>(null)
  const [errors, setErrors] = useState<Errors>({})
  const [busy, setBusy] = useState(false)
  const [order, setOrder] = useState<{ orderId: string } | null>(null)
  const [done, setDone] = useState(false)

  // each step opens at the top, so its heading and instructions are visible
  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }) }, [step])

  const isPk = address.countryCode === "PK"
  // EasyPaisa, JazzCash and cash on delivery only work for addresses in Pakistan
  const effectiveMethod: PaymentMethod = !isPk && method !== "card" ? "card" : method
  const isWalletMethod = effectiveMethod === "easypaisa" || effectiveMethod === "jazzcash"
  const walletName = PAYMENT_LABELS[effectiveMethod]
  const totalPkr = cartTotalAmount

  const buildPayload = (extra: any = {}) => ({
    method: effectiveMethod,
    items: (cartProducts || []).map((i) => ({ id: i.id, quantity: i.quantity, color: i.selectedImg?.color })),
    contact: { name: contactName.trim(), phone: contactPhone.trim() },
    address: {
      countryCode: address.countryCode,
      state: address.state,
      city: address.city.trim(),
      postal_code: address.postal_code.trim(),
      line1: address.line1.trim(),
      line2: address.line2.trim(),
    },
    ...extra,
  })

  // Errors are shown next to the field they belong to, and the first one gets focus.
  const validateDetails = (): boolean => {
    const e: Errors = {}
    if (contactName.trim().length < 2) e.fullname = "Enter your full name"
    if (!isValidContactPhone(contactPhone)) e.phone = "Enter a phone number like 0300 1234567"
    if (!address.state) e.state = "Choose your province or region"
    if (!address.city.trim()) e.city = "Enter your city"
    if (!address.line1.trim()) e.line1 = "Enter your house number and street"
    setErrors(e)
    const first = Object.keys(e)[0]
    if (first) {
      document.getElementById(first)?.focus()
      return false
    }
    return true
  }

  const finish = (orderId: string, emailTo?: string) => {
    setDone(true)
    handleClearCart()
    handleSetPaymentIntent(null)
    const q = new URLSearchParams({ placed: "1" })
    if (emailTo) q.set("email", emailTo)
    router.push(`/order/${orderId}?${q.toString()}`)
    router.refresh()
  }

  const handleContinue = async () => {
    if (!validateDetails()) return

    if (effectiveMethod === "cod") {
      setBusy(true)
      try {
        const res = await axios.post("/api/checkout", buildPayload())
        finish(res.data.orderId, res.data.emailTo)
      } catch (e) {
        toast.error(errorMessage(e))
        setBusy(false)
      }
      return
    }

    if (effectiveMethod === "card") {
      setBusy(true)
      try {
        const res = await axios.post("/api/checkout", buildPayload())
        setOrder({ orderId: res.data.orderId })
        setStep("card")
      } catch (e) {
        toast.error(errorMessage(e))
      }
      setBusy(false)
      return
    }

    const guess = normalizePkMobile(contactPhone)
    if (guess && !walletNumber) setWalletNumber(guess)
    setStep("wallet")
  }

  const sendWalletRequest = async () => {
    if (!normalizePkMobile(walletNumber)) {
      setWalletError("Enter a Pakistani mobile number, for example 0300 1234567")
      document.getElementById("wallet")?.focus()
      return
    }
    setWalletError(null)
    setBusy(true)
    try {
      const res = await axios.post("/api/checkout", buildPayload({ walletNumber }))
      setOrder({ orderId: res.data.orderId })
      setStep("approve")
    } catch (e) {
      toast.error(errorMessage(e))
    }
    setBusy(false)
  }

  const approveWalletPayment = async () => {
    if (!order) return
    setBusy(true)
    try {
      const res = await axios.post("/api/checkout/confirm", { orderId: order.orderId })
      finish(order.orderId, res.data.emailTo)
    } catch (e) {
      toast.error(errorMessage(e))
      setBusy(false)
    }
  }

  if (done) {
    return (
      <div className="mx-auto mt-16 max-w-md text-center" role="status">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-ok-soft text-ok"><MdCheck size={30}/></span>
        <p className="mt-4 font-display text-2xl font-bold">Order placed</p>
        <p className="mt-1 text-ink-muted">Opening your order page…</p>
      </div>
    )
  }

  if (!cartProducts || cartProducts.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-panel bg-mist px-6 py-16 text-center">
        <p className="font-display text-3xl font-bold">Your cart is empty</p>
        <p className="mt-2 text-ink-muted">Add something to your cart, then come back here to check out.</p>
        <Link href="/" className="btn-dark mt-7">Start shopping</Link>
      </div>
    )
  }

  const methodCard = (id: PaymentMethod, title: string, text: string, Icon: any, needsPk: boolean) => {
    const disabled = needsPk && !isPk
    const selected = effectiveMethod === id
    return (
      <label
        key={id}
        className={`relative flex items-start gap-3 rounded-field border p-4 transition
          ${selected ? "border-volt bg-volt-50 shadow-ring" : "border-line bg-white"}
          ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:border-volt-300"}`}
      >
        <input type="radio" name="payment-method" className="mt-1 h-4 w-4 accent-volt" checked={selected} disabled={disabled} onChange={() => setMethod(id)} />
        <div className="flex-1">
          <div className="flex items-center gap-2 font-bold"><Icon className="text-volt" size={17} aria-hidden="true"/> {title}</div>
          <div className="mt-0.5 text-sm text-ink-muted">{disabled ? "Only for addresses in Pakistan" : text}</div>
        </div>
      </label>
    )
  }

  const steps = ["Cart", "Delivery and payment", effectiveMethod === "card" ? "Card details" : isWalletMethod ? `Pay with ${walletName}` : "Order placed"]
  const currentStepIndex = step === "details" ? 1 : 2

  const fieldErr = (key: keyof Errors) => errors[key] ? (
    <p id={`${key}-error`} className="field-error"><MdErrorOutline aria-hidden="true"/>{errors[key]}</p>
  ) : null

  const summary = (
    <aside aria-label="Order summary" className="h-fit rounded-panel bg-mist p-6 lg:sticky lg:top-40">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-xl font-bold">Order summary</h2>
        <Link href="/cart" className="link text-sm">Edit cart</Link>
      </div>
      <ul className="mt-5 flex max-h-[340px] flex-col gap-4 overflow-y-auto">
        {cartProducts.map((item) => (
          <li key={item.id} className="flex items-center gap-3 text-sm">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-field bg-white">
              <Image src={item.selectedImg?.image || "/placeholder.svg"} alt="" fill sizes="64px" className="photo-blend object-contain p-1.5" />
              <span className="absolute -right-0 -top-0 grid h-5 min-w-[20px] place-items-center rounded-full bg-ink px-1 text-[11px] font-bold text-white">{item.quantity}</span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="line-clamp-2 font-bold">{item.name}</div>
              <div className="text-ink-muted">{item.selectedImg?.color}</div>
            </div>
            <Price amount={item.price * item.quantity} className="tabular font-bold" />
          </li>
        ))}
      </ul>
      <dl className="mt-5 space-y-2 border-t border-ink/10 pt-5 text-[15px]">
        <div className="flex justify-between"><dt className="text-ink-muted">Subtotal ({cartTotalQty} {cartTotalQty === 1 ? "item" : "items"})</dt><dd><Price amount={totalPkr} className="tabular"/></dd></div>
        <div className="flex justify-between"><dt className="text-ink-muted">Delivery</dt><dd className="font-semibold text-ok">Free</dd></div>
        <div className="flex items-baseline justify-between pt-2"><dt className="font-bold">Total</dt><dd><Price amount={totalPkr} className="tabular text-2xl font-extrabold" /></dd></div>
      </dl>
      <p className="mt-4 flex items-start gap-2 text-xs text-ink-muted"><MdLockOutline className="mt-0.5 shrink-0"/> A confirmation email goes to {currentUser.email} as soon as your order is placed.</p>
    </aside>
  )

  return (
    <div className="mx-auto max-w-[1180px]">
      <h1 className="text-display font-bold">Checkout</h1>
      <ol className="mb-8 mt-5 flex flex-wrap items-center gap-2 text-sm" aria-label="Checkout progress">
        {steps.map((s, i) => (
          <li key={s} className="flex items-center gap-2" aria-current={i === currentStepIndex ? "step" : undefined}>
            <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${i < currentStepIndex ? "bg-ok text-white" : i === currentStepIndex ? "bg-ink text-white" : "bg-mist text-ink-muted"}`}>
              {i < currentStepIndex ? <MdCheck size={16}/> : i + 1}
            </span>
            <span className={i === currentStepIndex ? "font-bold" : "text-ink-muted"}>{s}</span>
            {i < steps.length - 1 && <span className="mx-1 h-px w-8 bg-line" aria-hidden="true"/>}
          </li>
        ))}
      </ol>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_400px]">
        <div className="flex flex-col gap-6">
          {step === "details" && (
            <form noValidate onSubmit={(e) => { e.preventDefault(); handleContinue() }} className="flex flex-col gap-6">
              <section className="panel p-6">
                <h2 className="mb-5 font-display text-xl font-bold">Contact</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="field-label" htmlFor="fullname">Full name</label>
                    <input id="fullname" className="input" value={contactName} onChange={(e) => { setContactName(e.target.value); setErrors((x) => ({ ...x, fullname: undefined })) }} autoComplete="name" aria-invalid={!!errors.fullname} aria-describedby={errors.fullname ? "fullname-error" : undefined}/>
                    {fieldErr("fullname")}
                  </div>
                  <div>
                    <label className="field-label" htmlFor="phone">Phone number</label>
                    <input id="phone" className="input" value={contactPhone} onChange={(e) => { setContactPhone(e.target.value); setErrors((x) => ({ ...x, phone: undefined })) }} placeholder="0300 1234567" inputMode="tel" autoComplete="tel" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "phone-error" : "phone-hint"}/>
                    {fieldErr("phone") || <p id="phone-hint" className="field-hint">The courier calls this number before delivery</p>}
                  </div>
                </div>
              </section>

              <section className="panel p-6">
                <h2 className="mb-5 font-display text-xl font-bold">Delivery address</h2>
                <AddressFields value={address} onChange={(v) => { setAddress(v); setErrors((x) => ({ ...x, state: undefined, city: undefined, line1: undefined })) }} errors={errors} />
              </section>

              <section className="panel p-6">
                <h2 className="mb-5 font-display text-xl font-bold">Payment</h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {methodCard("cod", "Cash on delivery", "Pay in cash when the parcel arrives", FaMoneyBillWave, true)}
                  {methodCard("easypaisa", "EasyPaisa", "Approve the payment in your EasyPaisa app", FaMobileAlt, true)}
                  {methodCard("jazzcash", "JazzCash", "Approve the payment in your JazzCash app", FaMobileAlt, true)}
                  {methodCard("card", "Credit or debit card", "Visa or Mastercard", FaCreditCard, false)}
                </div>
              </section>

              <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Link href="/cart" className="btn-ghost"><MdArrowBack/> Back to cart</Link>
                <button type="submit" className="btn-primary btn-lg" disabled={busy}>
                  {busy ? "Placing your order…" : effectiveMethod === "cod" ? `Place order, ${formatMoney(totalPkr)}` : isWalletMethod ? `Continue to ${walletName}` : "Continue to card details"}
                </button>
              </div>
            </form>
          )}

          {step === "wallet" && (
            <section className="panel p-6 md:p-8">
              <h2 className="font-display text-2xl font-bold">Pay with {walletName}</h2>
              <p className="mt-2 text-ink-muted">Enter the mobile number of your {walletName} account. We&apos;ll send it a payment request.</p>
              <div className="my-6 flex items-center justify-between rounded-field bg-volt-50 p-4">
                <span className="font-semibold text-ink-muted">Amount</span>
                <span className="tabular text-2xl font-extrabold">{formatMoney(totalPkr)}</span>
              </div>
              <label className="field-label" htmlFor="wallet">{walletName} mobile number</label>
              <input id="wallet" className="input" value={walletNumber} onChange={(e) => { setWalletNumber(e.target.value); setWalletError(null) }} placeholder="0300 1234567" inputMode="tel" autoFocus aria-invalid={!!walletError}/>
              {walletError && <p className="field-error"><MdErrorOutline/>{walletError}</p>}
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                <button type="button" className="btn-ghost" onClick={() => setStep("details")} disabled={busy}><MdArrowBack/> Back to delivery details</button>
                <button type="button" className="btn-primary btn-lg" disabled={busy} onClick={sendWalletRequest}>{busy ? "Sending request…" : `Send payment request`}</button>
              </div>
            </section>
          )}

          {step === "approve" && (
            <section className="panel p-6 md:p-8">
              <h2 className="font-display text-2xl font-bold">Approve the payment on your phone</h2>
              <p className="mt-3 text-ink-muted">
                We sent a request for <b className="text-ink">{formatMoney(totalPkr)}</b> to {walletName} account <b className="text-ink">{normalizePkMobile(walletNumber)}</b>.
                Open the {walletName} app and approve it.
              </p>
              <div className="my-6 rounded-field border border-warn/30 bg-warn-soft p-4 text-sm text-warn">
                <b>Demo mode:</b> no real money moves. Press the button below to act as if you approved it on your phone.
              </div>
              <button type="button" className="btn-primary btn-lg w-full" disabled={busy} onClick={approveWalletPayment}>{busy ? "Confirming…" : "I approved the payment"}</button>
            </section>
          )}

          {step === "card" && order && (
            <section className="panel p-6 md:p-8">
              <h2 className="mb-5 font-display text-2xl font-bold">Card details</h2>
              <CardPayForm
                orderId={order.orderId}
                chargeLabel={formatMoney(totalPkr)}
                onPaid={(id, emailTo) => finish(id, emailTo)}
                onBack={() => setStep("details")}
              />
            </section>
          )}
        </div>

        {summary}
      </div>
    </div>
  )
}

export default CheckoutClient;
