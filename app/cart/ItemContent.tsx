"use client"

import Link from "next/link";
import { CartProductType } from "../product/[productId]/ProductDetails";
import Price from "../components/Price";
import { truncateText } from "@/utils/truncateText";
import { MdRemoveShoppingCart } from "react-icons/md";
import Image from "next/image";
import SetQuantity from "../components/products/SetQuantity";
import { useCart } from "@/hooks/useCart";

interface ItemContentProps{
    item: CartProductType
}

const ItemContent:React.FC<ItemContentProps> = ({item}) => {
    const{handleRemoveProductFromCart, handleCartQtyIncrease,handleCartQtyDecrease} = useCart();
  return (
    <div className=" grid grid-cols-5 text-xs md:text-sm gap-4 border-t-[1.5px] border-slate-200 py-4 items-center">
     {/* for image */}
    <div className="col-span-2 justify-self-start flex gap-2 md:gap-2">
     <Link href={`/product/${item.id}`}>

        <div className="relative w-[70px] aspect-square">
            <Image src={item.selectedImg.image}
            alt={item.name} fill className="object-contain"
            />
        </div>

     </Link>

       <div className="flex flex-col justify-between">
    <Link href={`/product/${item.id}`}>
    {truncateText(item.name)}
    </Link>
    <div>{item.selectedImg.color}</div>
       <div className="flex items-center gap-3 w-[70px]">
         <button className="text-red-500 underline flex items-center gap-1" onClick={()=>handleRemoveProductFromCart(item)}>
          <MdRemoveShoppingCart size={20} /> Remove
        </button>
       </div>

       </div>
    </div>
    {/* for price */}
    <div className="font-bold justify-self-center"> <Price amount={item.price}/></div>
    {/* for Quantity */}
    <div className="justify-self-center">
     <SetQuantity
     cartCounter={true}
     cartProduct={item}
     handleQtyIncrease={()=>{handleCartQtyIncrease(item)}}
     handleQtyDecrease={() => {handleCartQtyDecrease(item)}}
     />
    </div>
    {/* for total */}
    <div className="justify-self-end font-semibold">
    <Price amount={item.price * item.quantity}/>
    </div>
    </div>
  )
}

export default ItemContent