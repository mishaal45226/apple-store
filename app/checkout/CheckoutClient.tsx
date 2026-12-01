"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import axios from "axios"
import toast from "react-hot-toast"
import { FaCreditCard, FaMobileAlt, FaMoneyBillWave } from "react-icons/fa"
import { useCart } from "@/hooks/useCart"
import { SafeUser } from "@/types"
import { formatMoney } from "@/utils/currency"
import {
  PAYMENT_LABELS,
  PaymentMethod,
  isValidContactPhone,
  normalizePkMobile,
} from "@/utils/payments"
import Button from "../components/Button"
import Price from "../components/Price"
import AddressFields, { AddressValues, emptyAddress } from "./AddressFields"
import CardPayForm from "./CheckoutForm"

type Step = "details" | "wallet" | "approve" | "card"

const fieldClass =
  "w-full border border-slate-300 rounded-md px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-purple-300"

const errorMessage = (e: any) => e?.response?.data?.error || "Something went wrong. Please try again."

interface CheckoutClientProps {
  currentUser: SafeUser
}

const CheckoutClient: React.FC<CheckoutClientProps> = ({ currentUser }) => {
  const router = useRouter()
  const { cartProducts, cartTotalAmount, handleClearCart, handleSetPaymentIntent } = useCart()

  const [step, setStep] = useState<Step>("details")
  const [method, setMethod] = useState<PaymentMethod>("easypaisa")
  const [contactName, setContactName] = useState(currentUser.name || "")
  const [contactPhone, setContactPhone] = useState("")
  const [address, setAddress] = useState<AddressValues>(emptyAddress)
  const [walletNumber, setWalletNumber] = useState("")
  const [busy, setBusy] = useState(false)
  const [order, setOrder] = useState<{ orderId: string } | null>(null)
  const [done, setDone] = useState(false)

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

  const validateDetails = (): string | null => {
    if (contactName.trim().length < 2) return "Please enter your full name"
    if (!isValidContactPhone(contactPhone)) return "Please enter a valid phone number"
    if (!address.state) return "Please choose your region"
    if (!address.city.trim()) return "Please enter your city"
    if (!address.line1.trim()) return "Please enter address line 1"
    return null
  }

  const finish = (orderId: string, message: string) => {
    setDone(true)
    handleClearCart()
    handleSetPaymentIntent(null)
    toast.success(message)
    router.push(`/order/${orderId}`)
    router.refresh()
  }

  const handleContinue = async () => {
    const problem = validateDetails()
    if (problem) return toast.error(problem)

    if (effectiveMethod === "cod") {
      setBusy(true)
      try {
        const res = await axios.post("/api/checkout", buildPayload())
        finish(res.data.orderId, "Order placed! Please pay in cash on delivery.")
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

    // EasyPaisa / JazzCash: go to the page where the mobile number is entered
    const guess = normalizePkMobile(contactPhone)
    if (guess && !walletNumber) setWalletNumber(guess)
    setStep("wallet")
  }

  const sendWalletRequest = async () => {
    if (!normalizePkMobile(walletNumber)) {
      return toast.error("Enter a valid Pakistani mobile number, for example 0300 1234567")
    }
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
      await axios.post("/api/checkout/confirm", { orderId: order.orderId })
      finish(order.orderId, `${walletName} payment received. Thank you!`)
    } catch (e) {
      toast.error(errorMessage(e))
      setBusy(false)
    }
  }

  if (done) {
    return <p className="text-center text-lg font-semibold text-purple-800 mt-20">Thank you! Taking you to your order...</p>
  }

  if (!cartProducts || cartProducts.length === 0) {
    return (
      <div className="text-center mt-16">
        <p className="text-2xl font-semibold text-slate-700">Your cart is empty</p>
        <Link href="/" className="inline-block mt-4 px-5 py-2 rounded-md bg-purple-700 text-white font-semibold">Start shopping</Link>
      </div>
    )
  }

  const methodCard = (id: PaymentMethod, title: string, text: string, Icon: any, needsPk: boolean) => {
    const disabled = needsPk && !isPk
    const selected = effectiveMethod === id
    return (
      <label
        key={id}
        className={`flex items-start gap-3 border rounded-lg p-3 cursor-pointer transition ${
          selected ? "border-purple-700 bg-purple-50 ring-1 ring-purple-700" : "border-slate-300 bg-white"
        } ${disabled ? "opacity-50 cursor-not-allowed" : "hover:border-purple-400"}`}
      >
        <input
          type="radio"
          name="payment-method"
          className="mt-1"
          checked={selected}
          disabled={disabled}
          onChange={() => setMethod(id)}
        />
        <Icon className="mt-1 text-purple-700" size={20} />
        <div>
          <div className="font-semibold">{title}</div>
          <div className="text-sm text-slate-500">{disabled ? "Available for addresses in Pakistan only" : text}</div>
        </div>
      </label>
    )
  }

  const steps = [
    { id: "details", label: "Delivery & payment" },
    { id: "pay", label: effectiveMethod === "card" ? "Card details" : isWalletMethod ? `${walletName} number` : "Confirm" },
  ]
  const currentStepIndex = step === "details" ? 0 : 1

  const summary = (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 md:p-5 h-fit lg:sticky lg:top-40">
      <h2 className="font-semibold text-lg mb-3">Order summary</h2>
      <div className="flex flex-col gap-3 max-h-[320px] overflow-y-auto">
        {cartProducts.map((item) => (
          <div key={item.id} className="flex items-center gap-3 text-sm">
            <div className="relative h-14 w-14 shrink-0 rounded-md bg-slate-50 border border-slate-200 overflow-hidden">
              <Image src={item.selectedImg?.image || "/placeholder.svg"} alt={item.name} fill sizes="56px" className="object-contain p-1" />
            </div>
            <div className="flex-grow">
              <div className="font-medium line-clamp-2">{item.name}</div>
              <div className="text-slate-500">{item.selectedImg?.color} &middot; Qty {item.quantity}</div>
            </div>
            <Price amount={item.price * item.quantity} className="font-semibold" />
          </div>
        ))}
      </div>
      <div className="border-t border-slate-200 mt-4 pt-4 flex justify-between items-center">
        <span className="font-semibold">Total</span>
        <Price amount={totalPkr} className="text-2xl font-bold text-purple-800" />
      </div>
      <div className="mt-3 text-xs text-slate-500 leading-relaxed">
        You pay <b>Rs {Math.round(totalPkr).toLocaleString("en-US")}</b> (Pakistani Rupees).
      </div>
    </div>
  )

  return (
    <div className="max-w-[1100px] mx-auto">
      <h1 className="text-2xl md:text-3xl font-bold text-slate-800 mb-4">Checkout</h1>

      <div className="flex items-center gap-3 mb-6 text-sm">
        {steps.map((s, i) => (
          <div key={s.id} className="flex items-center gap-2">
            <span className={`h-7 w-7 rounded-full flex items-center justify-center font-semibold ${i <= currentStepIndex ? "bg-purple-700 text-white" : "bg-slate-200 text-slate-600"}`}>{i + 1}</span>
            <span className={i <= currentStepIndex ? "font-semibold text-slate-800" : "text-slate-500"}>{s.label}</span>
            {i === 0 && <span className="w-8 h-px bg-slate-300" />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-6">

          {step === "details" && (
            <>
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 md:p-5">
                <h2 className="font-semibold text-lg mb-4">Contact</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1" htmlFor="fullname">Full name</label>
                    <input id="fullname" className={fieldClass} value={contactName} onChange={(e) => setContactName(e.target.value)} autoComplete="name" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" htmlFor="phone">Phone number</label>
                    <input id="phone" className={fieldClass} value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="0300 1234567" autoComplete="tel" />
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 md:p-5">
                <h2 className="font-semibold text-lg mb-4">Delivery address</h2>
                <AddressFields value={address} onChange={setAddress} />
              </div>

              <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 md:p-5">
                <h2 className="font-semibold text-lg mb-4">Payment method</h2>
                <div className="flex flex-col gap-3">
                  {methodCard("easypaisa", "EasyPaisa", "Pay with your EasyPaisa mobile account", FaMobileAlt, true)}
                  {methodCard("jazzcash", "JazzCash", "Pay with your JazzCash mobile account", FaMobileAlt, true)}
                  {methodCard("card", "Credit / Debit card", "Visa or Mastercard", FaCreditCard, false)}
                  {methodCard("cod", "Cash on Delivery", "Pay in cash when your order arrives", FaMoneyBillWave, true)}
                </div>
              </div>

              <Button
                label={busy ? "Please wait..." : effectiveMethod === "cod" ? "Place order" : "Continue"}
                disabled={busy}
                onClick={handleContinue}
              />
            </>
          )}

          {step === "wallet" && (
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 md:p-6">
              <h2 className="font-semibold text-xl mb-1">Pay with {walletName}</h2>
              <p className="text-slate-500 text-sm mb-5">
                Enter the mobile number of your {walletName} account. We will send a payment request for the amount below.
              </p>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-5 flex justify-between items-center">
                <span className="text-slate-600">Amount to pay</span>
                <span className="text-2xl font-bold text-purple-800">Rs {Math.round(totalPkr).toLocaleString("en-US")}</span>
              </div>
              <label className="block text-sm font-medium mb-1" htmlFor="wallet">{walletName} mobile number</label>
              <input
                id="wallet"
                className={fieldClass}
                value={walletNumber}
                onChange={(e) => setWalletNumber(e.target.value)}
                placeholder="0300 1234567"
                inputMode="tel"
                autoFocus
              />
              <div className="flex flex-col gap-3 mt-6">
                <Button label={busy ? "Sending request..." : `Send ${walletName} payment request`} disabled={busy} onClick={sendWalletRequest} />
                <button type="button" className="text-sm text-purple-800 underline" onClick={() => setStep("details")} disabled={busy}>
                  Back to delivery details
                </button>
              </div>
            </div>
          )}

          {step === "approve" && (
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 md:p-6">
              <h2 className="font-semibold text-xl mb-1">Approve the payment</h2>
              <p className="text-slate-600 mb-4">
                We sent a request for <b>Rs {Math.round(totalPkr).toLocaleString("en-US")}</b> to your {walletName} account{" "}
                <b>{normalizePkMobile(walletNumber)}</b>. Open your {walletName} app (or the approval prompt on your phone) and approve it.
              </p>
              <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 mb-5">
                <b>Demo mode:</b> no real money is moved. Real {walletName} payments need a {walletName} merchant account connected to this shop.
                Press the button below to simulate that you approved the payment on your phone.
              </div>
              <Button label={busy ? "Confirming..." : "I approved the payment (demo)"} disabled={busy} onClick={approveWalletPayment} />
            </div>
          )}

          {step === "card" && order && (
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 md:p-6">
              <h2 className="font-semibold text-xl mb-4">Pay by card</h2>
              <CardPayForm
                orderId={order.orderId}
                chargeLabel={formatMoney(totalPkr)}
                onPaid={(id) => finish(id, "Payment successful (demo). Thank you!")}
                onBack={() => setStep("details")}
              />
            </div>
          )}
        </div>

        {summary}
      </div>
    </div>
  )
}

export default CheckoutClient;
