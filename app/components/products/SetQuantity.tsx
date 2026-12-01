'use client'

import { MdAdd, MdRemove } from "react-icons/md"
import { CartProductType } from "@/app/product/[productId]/ProductDetails"

interface SetQtyProps{
    cartCounter?: boolean,
    cartProduct: CartProductType,
    handleQtyIncrease : () => void,
    handleQtyDecrease : () => void,
}

// Quantity stepper with large, labelled buttons. The minus button is disabled at 1
// so you cannot make an invalid choice (error prevention).
const SetQuantity:React.FC<SetQtyProps> = ({ cartCounter, cartProduct, handleQtyIncrease, handleQtyDecrease }) => {
  const btn = "grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-mist-deep disabled:cursor-not-allowed disabled:opacity-35"
  return (
    <div className={cartCounter ? "" : "flex items-center gap-4"}>
      {!cartCounter && <span className="text-sm font-bold">Quantity</span>}
      <div className="inline-flex items-center gap-1 rounded-full bg-mist p-1">
        <button type="button" onClick={handleQtyDecrease} disabled={cartProduct.quantity <= 1} aria-label={`Decrease quantity of ${cartProduct.name}`} className={btn}>
          <MdRemove size={18}/>
        </button>
        <output aria-live="polite" aria-label="Quantity" className="tabular w-8 text-center text-[15px] font-bold">{cartProduct.quantity}</output>
        <button type="button" onClick={handleQtyIncrease} disabled={cartProduct.quantity >= 99} aria-label={`Increase quantity of ${cartProduct.name}`} className={btn}>
          <MdAdd size={18}/>
        </button>
      </div>
    </div>
  )
}

export default SetQuantity
