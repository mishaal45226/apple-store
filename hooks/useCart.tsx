import { CartProductType } from "@/app/product/[productId]/ProductDetails";
import { createContext, useContext, useEffect } from "react";
import { useState, useCallback } from "react";
import { toast } from 'react-hot-toast';

type CartContextType = {
    cartTotalQty : number;
    cartTotalAmount: number;
    cartProducts : CartProductType[] | null;
    handleAddProductToCart: (product:CartProductType, opts?: { silent?: boolean }) => void;
    handleRemoveProductFromCart :(product:CartProductType) => void;
    handleCartQtyIncrease:(product:CartProductType) => void;
    handleCartQtyDecrease:(product:CartProductType) => void;
    handleClearCart:() => void;
    restoreCart:(items: CartProductType[] | null) => void;
    paymentIntent: string| null;
    handleSetPaymentIntent:(val: string|null) => void;
}

interface Props{
    [propName:string]:any
}

const CART_KEY = 'MKPurchasesEshop'
const MAX_QTY = 99

export const CartContext = createContext<CartContextType | null> (null);

const save = (items: CartProductType[] | null) => {
    try { localStorage.setItem(CART_KEY, JSON.stringify(items)) } catch {}
}

export const CartContextProvider = (props: Props) =>{
    const [cartTotalQty, setCartTotalQty] = useState(0);
    const [cartTotalAmount, setCartTotalAmount] = useState(0);
    const [cartProducts, setCartProducts] = useState<CartProductType[] | null>(null)
    const [paymentIntent, setPaymentIntent] = useState<string|null>(null);

    useEffect(() =>{
        try {
            const cProducts: CartProductType[] | null = JSON.parse(localStorage.getItem(CART_KEY) || 'null');
            const pi: string | null = JSON.parse(localStorage.getItem('MKPurchasesPaymentIntent') || 'null')
            setCartProducts(Array.isArray(cProducts) ? cProducts : null);
            setPaymentIntent(pi);
        } catch {
            setCartProducts(null)
        }
    }, [])

    // totals for the header badge and the cart page
    useEffect(()=>{
        const list = cartProducts || []
        const { total, qty } = list.reduce((acc, item) => {
            acc.total += item.price * item.quantity;
            acc.qty += item.quantity;
            return acc;
        }, { total: 0, qty: 0 });
        setCartTotalQty(qty);
        setCartTotalAmount(total);
    },[cartProducts])

    const update = useCallback((items: CartProductType[] | null) => {
        setCartProducts(items)
        save(items)
    }, [])

    // Adding the same product again increases its quantity instead of creating a duplicate line.
    const handleAddProductToCart = useCallback((product:CartProductType, opts?: { silent?: boolean }) => {
        const list = cartProducts ? [...cartProducts] : []
        const i = list.findIndex((item) => item.id === product.id)
        if (i > -1) {
            const qty = Math.min(MAX_QTY, list[i].quantity + product.quantity)
            list[i] = { ...list[i], quantity: qty, selectedImg: product.selectedImg }
            update(list)
            if (!opts?.silent) toast.success(`${product.name}: quantity is now ${qty}`, { id: "cart-added" })
            return
        }
        update([...list, product])
        if (!opts?.silent) toast.success(`Added ${product.name}${product.selectedImg?.color ? ` (${product.selectedImg.color})` : ""} to your cart`, { id: "cart-added" });
    }, [cartProducts, update])

    // Removing shows an Undo button for a few seconds (HCI: easy reversal of actions)
    const handleRemoveProductFromCart = useCallback((product: CartProductType) => {
        if (!cartProducts) return
        const before = cartProducts
        update(cartProducts.filter((item) => item.id !== product.id));
        toast((t) => (
            <span className="flex items-center gap-3">
                Removed {product.name}
                <button
                    className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold hover:bg-white/25"
                    onClick={() => { update(before); toast.dismiss(t.id); toast.success("Item restored", { id: "cart-restore" }) }}
                >
                    Undo
                </button>
            </span>
        ), { id: "cart-removed", duration: 5000 });
    }, [cartProducts, update]);

    const handleCartQtyIncrease = useCallback((product:CartProductType)=>{
        if (product.quantity >= MAX_QTY) return toast.error(`You can order up to ${MAX_QTY} of one item`);
        if (!cartProducts) return
        update(cartProducts.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item))
    },[cartProducts, update]);

    const handleCartQtyDecrease = useCallback((product:CartProductType)=>{
        if (product.quantity <= 1) return
        if (!cartProducts) return
        update(cartProducts.map((item) => item.id === product.id ? { ...item, quantity: item.quantity - 1 } : item))
    },[cartProducts, update]);

    const handleClearCart = useCallback(()=>{
        update(null)
    },[update])

    const restoreCart = useCallback((items: CartProductType[] | null) => update(items), [update])

    const handleSetPaymentIntent = useCallback((val:string|null)=>{
        setPaymentIntent(val);
        try { localStorage.setItem('MKPurchasesPaymentIntent', JSON.stringify(val)) } catch {}
    },[]);

    const value = {
        cartTotalQty,
        cartTotalAmount,
        cartProducts,
        handleAddProductToCart,
        handleRemoveProductFromCart,
        handleCartQtyIncrease,
        handleCartQtyDecrease,
        handleClearCart,
        restoreCart,
        paymentIntent,
        handleSetPaymentIntent,
    }
    return <CartContext.Provider value={value} {...props}/>
};

export const useCart = () =>{
  const context = useContext(CartContext);
  if(context === null){
    throw new Error("useCart must be used within a CartContextProvider")
  }
  return context;
}
