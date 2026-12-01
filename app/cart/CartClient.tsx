"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { MdArrowBack, MdLockOutline, MdOutlineShoppingBag } from "react-icons/md";
import { useCart } from "@/hooks/useCart"
import ItemContent from "./ItemContent";
import Price from "../components/Price";
import { SafeUser } from "@/types";
import { deliveryWindow } from "@/utils/catalog";
import toast from "react-hot-toast";

interface CartClientProps{
  currentUser: SafeUser | null;
}

const CartClient:React.FC<CartClientProps> = ({currentUser}) => {
  const router = useRouter();
  const { cartProducts, handleClearCart, restoreCart, cartTotalAmount, cartTotalQty } = useCart();
  const [confirmClear, setConfirmClear] = useState(false)

  if(!cartProducts || cartProducts.length === 0){
    return (
      <div className="mx-auto max-w-xl rounded-panel bg-mist px-6 py-16 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-white text-volt"><MdOutlineShoppingBag size={30}/></span>
        <h1 className="mt-5 font-display text-3xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-ink-muted">Browse the shop and tap &ldquo;Add&rdquo; on anything you like. It will wait here for you.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-dark">Start shopping</Link>
          {currentUser && <Link href="/orders" className="btn-outline">Track my orders</Link>}
        </div>
      </div>
    )
  }

  // Clearing asks first, then still offers Undo (error prevention + recovery)
  const clear = () => {
    const before = cartProducts
    handleClearCart()
    setConfirmClear(false)
    toast((t) => (
      <span className="flex items-center gap-3">Cart cleared
        <button className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold hover:bg-white/25" onClick={() => { restoreCart(before); toast.dismiss(t.id) }}>Undo</button>
      </span>
    ), { duration: 6000 })
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-display font-bold">Your cart</h1>
          <p className="mt-1 text-ink-muted">{cartTotalQty} {cartTotalQty === 1 ? "item" : "items"}</p>
        </div>
        <Link href="/" className="flex items-center gap-1 text-sm font-semibold text-ink-muted hover:text-ink"><MdArrowBack/> Continue shopping</Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <ul className="divide-y divide-line border-y border-line">
            {cartProducts.map((item) => <ItemContent key={item.id} item={item}/>)}
          </ul>
          <div className="mt-4">
            {confirmClear ? (
              <div role="alertdialog" aria-label="Remove all items?" className="flex flex-wrap items-center gap-3 rounded-field bg-bad-soft px-4 py-3 text-sm">
                <span className="font-semibold text-bad">Remove all {cartTotalQty} items from your cart?</span>
                <button type="button" className="btn-danger btn-sm" onClick={clear}>Yes, clear cart</button>
                <button type="button" className="btn-ghost btn-sm" onClick={() => setConfirmClear(false)}>Keep items</button>
              </div>
            ) : (
              <button type="button" className="text-sm font-semibold text-ink-muted underline-offset-4 hover:text-bad hover:underline" onClick={() => setConfirmClear(true)}>
                Clear cart
              </button>
            )}
          </div>
        </div>

        <aside aria-label="Order summary" className="h-fit rounded-panel bg-mist p-6 lg:sticky lg:top-40">
          <h2 className="font-display text-xl font-bold">Order summary</h2>
          <dl className="mt-5 space-y-3 text-[15px]">
            <div className="flex justify-between"><dt className="text-ink-muted">Subtotal</dt><dd><Price amount={cartTotalAmount} className="tabular font-semibold"/></dd></div>
            <div className="flex justify-between"><dt className="text-ink-muted">Delivery</dt><dd className="font-semibold text-ok">Free</dd></div>
            <div className="flex justify-between border-t border-ink/10 pt-4 text-lg"><dt className="font-bold">Total</dt><dd><Price amount={cartTotalAmount} className="tabular text-2xl font-extrabold"/></dd></div>
          </dl>
          <p className="mt-2 text-xs text-ink-muted">Estimated delivery {deliveryWindow()}</p>
          <button
            type="button"
            className="btn-primary btn-lg mt-6 w-full"
            onClick={() => router.push(currentUser ? "/checkout" : "/login?next=/checkout")}
          >
            <MdLockOutline size={18}/> {currentUser ? "Go to checkout" : "Log in to check out"}
          </button>
          {!currentUser && (
            <p className="mt-3 text-center text-sm text-ink-muted">
              New here? <Link href="/register?next=/checkout" className="link">Create an account</Link>. Your cart is saved.
            </p>
          )}
          <ul className="mt-6 flex flex-wrap gap-2 text-xs font-semibold text-ink-muted" aria-label="Payment methods">
            {["Cash on delivery", "EasyPaisa", "JazzCash", "Visa / Mastercard"].map((m) => (
              <li key={m} className="rounded-chip bg-white px-2.5 py-1">{m}</li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  )
}

export default CartClient;
