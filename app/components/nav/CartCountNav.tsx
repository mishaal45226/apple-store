"use client";
import Link from 'next/link';
import { useCart } from '@/hooks/useCart';
import { MdOutlineShoppingBag } from "react-icons/md"

// Cart button with a live item count (HCI: visibility of system status)
const CartCount = () => {
  const { cartTotalQty } = useCart();
  const label = cartTotalQty === 1 ? "Cart, 1 item" : `Cart, ${cartTotalQty} items`
  return (
    <Link href="/cart" aria-label={label} className='relative flex h-11 items-center gap-2 rounded-full bg-ink pl-3.5 pr-4 text-sm font-semibold text-white transition hover:bg-ink-soft'>
      <MdOutlineShoppingBag size={21} aria-hidden="true"/>
      <span className='hidden sm:inline'>Cart</span>
      <span className={`grid h-6 min-w-[24px] place-items-center rounded-full px-1.5 text-xs font-bold tabular ${cartTotalQty ? 'bg-volt text-white' : 'bg-white/15 text-white/80'}`}>
        {cartTotalQty}
      </span>
    </Link>
  )
}

export default CartCount
