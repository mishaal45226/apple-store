"use client";

import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { FaCcVisa, FaCcMastercard, FaLock } from "react-icons/fa";
import Button from "../components/Button";

interface CardPayFormProps {
  orderId: string
  chargeLabel: string   // e.g. "Rs 565,000"
  onPaid: (orderId: string) => void
  onBack: () => void
}

const fieldClass =
  "w-full border border-slate-300 rounded-md px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-purple-300";

// Luhn check: the standard "is this a plausible card number" test (no bank is contacted)
const luhnOk = (num: string) => {
  let sum = 0, alt = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let n = parseInt(num[i], 10);
    if (alt) { n *= 2; if (n > 9) n -= 9; }
    sum += n; alt = !alt;
  }
  return sum % 10 === 0;
};

const brandOf = (digits: string) => (digits.startsWith("4") ? "visa" : /^(5[1-5]|2[2-7])/.test(digits) ? "mastercard" : "");

// DEMO card form. Nothing here is sent to a bank or payment provider. The card number is
// validated in the browser only and is NEVER sent to the server or stored.
// To go live later, replace this component with the payment provider's hosted card form.
const CardPayForm: React.FC<CardPayFormProps> = ({ orderId, chargeLabel, onPaid, onBack }) => {
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [busy, setBusy] = useState(false);

  const digits = number.replace(/\D/g, "");
  const brand = brandOf(digits);

  const validate = (): string | null => {
    if (name.trim().length < 2) return "Enter the name on the card";
    if (digits.length < 13 || digits.length > 19 || !luhnOk(digits)) return "That card number is not valid";
    const m = expiry.match(/^(\d{2})\/(\d{2})$/);
    if (!m) return "Enter the expiry as MM/YY";
    const month = Number(m[1]), year = 2000 + Number(m[2]);
    if (month < 1 || month > 12) return "Enter a valid expiry month";
    const now = new Date();
    if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) return "This card has expired";
    if (!/^\d{3,4}$/.test(cvc)) return "Enter the 3 or 4 digit security code";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = validate();
    if (problem) return toast.error(problem);

    setBusy(true);
    try {
      // fake processing delay so the demo feels real
      await new Promise((r) => setTimeout(r, 1200));
      await axios.post("/api/checkout/confirm", { orderId });
      onPaid(orderId);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Your payment could not be completed");
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" autoComplete="off">
      <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
        <b>Demo mode:</b> no real card is charged and nothing is sent to a bank. Use any test number such as{" "}
        <button type="button" className="font-mono underline" onClick={() => { setNumber("4242 4242 4242 4242"); setExpiry("12/34"); setCvc("123"); if (!name) setName("Demo Customer"); }}>
          4242 4242 4242 4242
        </button>{" "}(tap to fill), any future expiry and any 3 digit code.
      </div>

      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="cardname">Name on card</label>
        <input id="cardname" className={fieldClass} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="cardnumber">Card number</label>
        <div className="relative">
          <input
            id="cardnumber"
            className={fieldClass + " pr-14 font-mono tracking-wider"}
            inputMode="numeric"
            placeholder="1234 5678 9012 3456"
            value={number}
            maxLength={23}
            onChange={(e) => setNumber(e.target.value.replace(/\D/g, "").slice(0, 19).replace(/(.{4})/g, "$1 ").trim())}
            autoComplete="off"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
            {brand === "visa" ? <FaCcVisa size={28} className="text-blue-700" /> : brand === "mastercard" ? <FaCcMastercard size={28} className="text-orange-600" /> : null}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="cardexp">Expiry (MM/YY)</label>
          <input
            id="cardexp"
            className={fieldClass + " font-mono"}
            inputMode="numeric"
            placeholder="MM/YY"
            value={expiry}
            maxLength={5}
            onChange={(e) => {
              const d = e.target.value.replace(/\D/g, "").slice(0, 4);
              setExpiry(d.length > 2 ? d.slice(0, 2) + "/" + d.slice(2) : d);
            }}
            autoComplete="off"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="cardcvc">Security code</label>
          <input
            id="cardcvc"
            className={fieldClass + " font-mono"}
            inputMode="numeric"
            placeholder="CVC"
            type="password"
            value={cvc}
            maxLength={4}
            onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))}
            autoComplete="off"
          />
        </div>
      </div>

      <div className="text-center text-sm text-slate-500 flex items-center justify-center gap-2">
        <FaLock size={12} /> Amount to pay: <span className="font-semibold text-slate-700">{chargeLabel}</span>
      </div>
      <Button label={busy ? "Processing..." : `Pay ${chargeLabel}`} disabled={busy} onClick={() => {}} />
      <button type="button" onClick={onBack} disabled={busy} className="text-sm text-purple-800 underline">
        Back to delivery details
      </button>
    </form>
  );
};

export default CardPayForm;
