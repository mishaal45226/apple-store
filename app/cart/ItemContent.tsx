"use client"

import Link from "next/link";
import Image from "next/image";
import { MdDeleteOutline } from "react-icons/md";
import { CartProductType } from "../product/[productId]/ProductDetails";
import Price from "../components/Price";
import SetQuantity from "../components/products/SetQuantity";
import { useCart } from "@/hooks/useCart";

interface ItemContentProps{
  item: CartProductType
}

const ItemContent:React.FC<ItemContentProps> = ({item}) => {
  const { handleRemoveProductFromCart, handleCartQtyIncrease, handleCartQtyDecrease } = useCart();
  return (
    <li className="flex gap-4 py-5 sm:gap-6">
      <Link href={`/product/${item.id}`} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-field bg-mist sm:h-28 sm:w-28">
        <Image src={item.selectedImg.image || "/placeholder.svg"} alt={item.name} fill sizes="112px" className="photo-blend object-contain p-2"/>
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <Link href={`/product/${item.id}`} className="font-bold leading-snug hover:underline">{item.name}</Link>
          {item.selectedImg.color && (
            <p className="mt-1 flex items-center gap-2 text-sm text-ink-muted">
              <span className="h-3.5 w-3.5 rounded-full ring-1 ring-black/10" style={{ background: item.selectedImg.colorCode }}/>
              {item.selectedImg.color}
            </p>
          )}
          <p className="mt-1 text-sm text-ink-muted"><Price amount={item.price}/> each</p>
        </div>
        <div className="flex items-center justify-between gap-2 sm:justify-end sm:gap-6">
          <SetQuantity
            cartCounter
            cartProduct={item}
            handleQtyIncrease={() => handleCartQtyIncrease(item)}
            handleQtyDecrease={() => handleCartQtyDecrease(item)}
          />
          <Price amount={item.price * item.quantity} className="tabular whitespace-nowrap text-right text-[16px] font-extrabold sm:w-28 sm:text-[17px]"/>
          <button type="button" onClick={() => handleRemoveProductFromCart(item)} aria-label={`Remove ${item.name}`}
            className="grid h-10 w-10 place-items-center rounded-full text-ink-muted transition hover:bg-bad-soft hover:text-bad">
            <MdDeleteOutline size={21}/>
          </button>
        </div>
      </div>
    </li>
  )
}

export default ItemContent
