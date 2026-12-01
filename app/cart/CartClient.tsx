"use client";
import { useCart } from "@/hooks/useCart"
import Link from "next/link";
import { MdArrowBack } from "react-icons/md";
import Heading from "../components/Heading";
import Button from "../components/Button";
import ItemContent from "./ItemContent";
import Price from "../components/Price";
import { useRouter } from "next/navigation";
import { SafeUser } from "@/types";

interface CartClient{
    currentUser: SafeUser| null;
}

const CartClient:React.FC<CartClient> = ({currentUser}) => {
const router = useRouter();
    const {cartProducts, handleClearCart, cartTotalAmount}=useCart();
    // This condition checks whether cartProducts doesn't exist (!cartProducts) or if it exists but is an empty array.
    if(!cartProducts || cartProducts.length === 0){
        return(
            <div className="flex flex-col items-center">
                <div className="text-2xl"> Your Cart is Empty</div>
                <div> 
                    <Link href={'/'} className=" text-slate-500 flex items-center gap-1 mt-2">
                    <MdArrowBack/>
                    <span>Start Shopping</span>
                    </Link>
                </div>
            </div>
        )
    }
  return (
    <div>
        <Heading title="Shopping Cart" center/>
        <div className="grid grid-cols-5 text-xs gap-4 pb-2 items-center mt-8"> 
            <div className="col-span-2 justify-self-start">PRODUCT</div>
            <div className="justify-self-center">PRICE</div>
            <div className="justify-self-center">QUANTITY</div>
            <div className="justify-self-end">TOTAL</div>
        </div>
        <div>
            {cartProducts && cartProducts.map((item) => {
                return <ItemContent key={item.id} item={item}/>
            })}
        </div>
        <div className=" border-t-[1.5px] border-slate-200 py-4 flex justify-between gap-4">
            <div className="w-[90px]">
                <Button
                label="Clear Cart"
                small
                outline
                onClick={()=>{handleClearCart()}}
                />
            </div>
            <div className="text-sm flex flex-col gap-1 items-start">
                    <div className="flex justify-between w-full text-base font-semibold" >
                    <span>SubTotal</span>
                    <Price amount={cartTotalAmount}/>
                    </div> 
                    <p className="text-slate-500">Taxes and Shipping Calculated at Checkout</p>
                    <Button
                    label={currentUser ?'CheckOut' :'Login to checkout'}
                    outline = {currentUser ? false: true}
                    onClick={()=>{currentUser? router.push("/checkout"): router.push("/login");}}
                    />
                    <Link href={'/'} className=" text-slate-500 flex items-center gap-1 mt-2">
                    <MdArrowBack/>
                    <span>Continue Shopping</span>
                    </Link>

            </div>
        </div>
    </div>
  )
}

export default CartClient;