import { CartProductType } from "@/app/product/[productId]/ProductDetails";
import { createContext, useContext, useEffect } from "react";
import { useState, useCallback } from "react";
import {toast} from 'react-hot-toast';

type CartContextType = {
    cartTotalQty : number;
    cartTotalAmount: number;
    cartProducts : CartProductType[] | null;
    handleAddProductToCart: (product:CartProductType) => void;
    handleRemoveProductFromCart :(product:CartProductType) => void;
    handleCartQtyIncrease:(product:CartProductType) => void;
    handleCartQtyDecrease:(product:CartProductType) => void;
    handleClearCart:() => void;
    paymentIntent: string| null;
    handleSetPaymentIntent:(val: string|null) => void;
    
}

// this interface excepts any type of props
interface Props{
    [propName:string]:any
}

export const CartContext = createContext<CartContextType | null> (null);

export const CartContextProvider = (props: Props) =>{
    const [cartTotalQty, setCartTotalQty] = useState(0);
    const [cartTotalAmount, setCartTotalAmount] = useState(0);
    const [cartProducts, setCartProducts] = useState<CartProductType[] | null>(null)
    const[paymentIntent, setPaymentIntent]=useState<string|null>(null);
 
    useEffect(() =>{
        const cartItems:any =  localStorage.getItem('MKPurchasesEshop');
         const cProducts:CartProductType[]|null =JSON.parse(cartItems);
        //  for stripe payments to get paymentintent for local storage
         const MKPurchasesPaymentIntent:any =localStorage.getItem('MKPurchasesPaymentIntent')
         const paymentIntent:string|null = JSON.parse(MKPurchasesPaymentIntent)

         setCartProducts(cProducts);
         setPaymentIntent(paymentIntent);
    }, [])

// this useEffect Manages subtotal for a cartpage
    useEffect(()=>{
        const getTotals=()=>{
            if(cartProducts){
                  const {total, qty} = cartProducts?.reduce((acc,item)=>{
                  const itemTotal = item.price * item.quantity
                    acc.total += itemTotal;
                    acc.qty += item.quantity;
                    return acc;
                },{
                    total:0,
                    qty:0
                });
                setCartTotalQty(qty);
                setCartTotalAmount(total);
            }
       };
       getTotals();
    },[cartProducts])
 
    const handleAddProductToCart = useCallback((product:CartProductType) => {
        // Side effects (toast, localStorage) must NOT live inside a setState callback:
        // React runs those twice in development, which showed the message two times.
        const updatedCart = cartProducts ? [...cartProducts, product] : [product];
        setCartProducts(updatedCart);
        localStorage.setItem('MKPurchasesEshop', JSON.stringify(updatedCart));
        toast.success("Product is added to cart", { id: "cart-added" });
    },
    [cartProducts])

    const handleRemoveProductFromCart = useCallback((product: CartProductType) => {
        if (cartProducts) {
            const updatedProducts = cartProducts.filter((item) => item.id !== product.id);
            setCartProducts(updatedProducts);
            toast.success("Product Removed");
            localStorage.setItem('MKPurchasesEshop', JSON.stringify(updatedProducts));
        }
    }, [cartProducts]);
    

    const handleCartQtyIncrease = useCallback((product:CartProductType)=>{
        let updatedCart;
     if(product.quantity === 99){
        return toast.error("Whoops, you've hit the maximum limit.");
     }

     if(cartProducts){
        updatedCart=[...cartProducts]
        const existingIndex = cartProducts.findIndex((item)=>item.id === product.id);
        // The findIndex method is used to find the index of the first element in the array that satisfies the given condition (item.id === product.id). If an element with the same id as the product being added is found in the cartProducts array, existingIndex will hold the index of that element. If not found, existingIndex will be -1.
     if(existingIndex > -1){
        updatedCart[existingIndex].quantity = ++updatedCart[existingIndex].quantity
     }
     setCartProducts(updatedCart)
     localStorage.setItem('MKPurchasesEshop',JSON.stringify(updatedCart));
     }
    },[cartProducts]);
   
    const handleCartQtyDecrease = useCallback((product:CartProductType)=>{
        let updatedCart;
     if(product.quantity === 1){
        return toast.error("Ooops Minimum Reached.");
     }

     if(cartProducts){
        updatedCart=[...cartProducts]
        // If it finds an item with an id that matches the product's id, it returns the index of that item in the items array.
        const existingIndex = cartProducts.findIndex((item)=>item.id === product.id);
     if(existingIndex > -1){
        updatedCart[existingIndex].quantity = --updatedCart[existingIndex].quantity
     }
     setCartProducts(updatedCart)
     localStorage.setItem('MKPurchasesEshop',JSON.stringify(updatedCart));
     }
    },[cartProducts]);

    const handleClearCart = useCallback(()=>{
     setCartProducts(null)
     setCartTotalQty(0)
     localStorage.setItem('MKPurchasesEshop',JSON.stringify(null));

    },[cartProducts])

    // use to store payment intent in localstorage
    const handleSetPaymentIntent = useCallback((val:string|null)=>{
    setPaymentIntent(val);
    localStorage.setItem('MKPurchasesPaymentIntent',JSON.stringify(val));
    },[paymentIntent]);

    const value = {

        cartTotalQty,
        cartTotalAmount,
        cartProducts,
        handleAddProductToCart,
        handleRemoveProductFromCart,
        handleCartQtyIncrease,
        handleCartQtyDecrease,
        handleClearCart,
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