"use client"
import Button from "@/app/components/Button"
import ProductImage from "@/app/components/products/ProductImage"
import SetColor from "@/app/components/products/SetColor"
import SetQuantity from "@/app/components/products/SetQuantity"
import { useCart } from "@/hooks/useCart"
import Stars from "@/app/components/Stars"
import { useRouter } from "next/navigation"
import { useCallback, useState,useEffect } from "react"
import {MdCheckCircle} from "react-icons/md"
import { toast } from "react-hot-toast"
import Price from "@/app/components/Price"
import { SafeUser } from "@/types"



interface ProductDetailsProps{
    product: any
    currentUser: SafeUser | null
}

export type CartProductType = {
    id: string,
    name : string,
    description: string,
    category : string,
    brand: string,
    selectedImg: SelectedImgType,
    quantity: number,
    price: number
}

export type SelectedImgType = {
 color: string,
 colorCode: string,
 image: string
}

const ProductDetails:React.FC<ProductDetailsProps> = ({product, currentUser}) => {
  // come from usecart context
  const router = useRouter();
   const{handleAddProductToCart, cartProducts}=useCart();
   const [isProductInCart, setIsProductInCart] = useState(false);

    const [cartProduct, setCartProduct] = useState<CartProductType>({
        id: product.id,
        name : product.name,
        description: product.description,
        category : product.category,
        brand: product.brand,
        selectedImg: {...(product.images?.[0] ?? { color: "", colorCode: "", image: "/placeholder.svg" })},
        quantity: 1,
        price: product.price,
    })

    // This functionality helps in managing the UI or behavior based on whether a product is already present in the cart. For instance, you might want to disable an "Add to Cart" button or show a different UI representation if the product is already in the cart.
    useEffect(() => {   
    setIsProductInCart(false)
    // item.id === product.id is the condition used for comparisonssss.If cartProducts exist, it searches for the index of the product within cartProducts. It uses findIndex to check if any item in the cartProducts array has an ID matching the ID of the product being added.
    if(cartProducts){
      const existingIndex = cartProducts.findIndex((item)=>item.id === product.id);

      if(existingIndex >-1){
        setIsProductInCart(true);
      }
    }
    }, [cartProducts])
    
    const Line = () =>{
        return <hr className="w-[30% my-2]"/>
    }

    const  productRating = product.reviews.reduce((acc:number, item:any) => item.rating + acc, 0 ) / (product.reviews.length || 1)

    const handleColorSelect = useCallback((value:SelectedImgType)=>{
     setCartProduct((prev) => {
        return {...prev, selectedImg: value};
     });
    },[cartProduct.selectedImg]);

    const handleQtyIncrease = useCallback(() => {
      setCartProduct((prev) => {
          const newQuantity = prev.quantity + 1;
          if (newQuantity <= 99) {
              return { ...prev, quantity: newQuantity };
          }
          return prev; 
      });
     }, [cartProduct]);
  
     const handleQtyDecrease = useCallback(() => {
      setCartProduct((prev) => {
          const newQuantity = prev.quantity - 1;
          if (newQuantity >= 1) {
              return { ...prev, quantity: newQuantity };
          }
          return prev; 
      });
     }, [cartProduct]);
  
   

   
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
     {/* for images */}
     <ProductImage
     cartProduct={cartProduct}
     product={product} 
     handleColorSelect={handleColorSelect}
     />
     {/* details */}
     <div className="flex flex-col gap-2 text-slate-500 font-medium">
      <h1 className="text-3xl font-medium text-slate-700">{product.name}</h1>
      <div className="flex items-center gap-2">
        <Stars value={productRating} size={22}/>
        <div>{product.reviews.length} {product.reviews.length === 1 ? "review" : "reviews"}</div>
      </div>
      <div className="text-3xl font-bold text-purple-800 my-1"><Price amount={product.price}/></div>
      <Line/>
      <div className="whitespace-pre-line text-slate-600 leading-relaxed">{product.description}</div>
      <Line/>
      <div>
        <span className="font-semibold"> CATEGORY:</span> {product.category}
      </div>
      <div>
        <span className="font-semibold"> BRAND:</span> {product.brand}
      </div>
      <div className={product.inStock ? 'text-green-500' : 'text-red-700'}>{product.inStock ? 'In Stock' : 'Out of Stock'}</div>
       <Line/>
       {isProductInCart? (<>
         <p className="mb-2 text-slate-500 flex items-center gap-1">
          <MdCheckCircle size={20} className="text-teal-400"/>
          <span>Product added to cart</span>
         </p>
         <div className="max-w-[300px]">
          <Button
          label="View Cart"
          outline
          onClick={()=>{
            router.push("/cart");
          }}
          />
         </div>
       </>
       ) :
        (
       <>
       <SetColor 
       cartProduct={cartProduct}
       images={product.images}
       handleColorSelect={handleColorSelect}
       />
       <Line/>
       
       <SetQuantity
       cartProduct={cartProduct}
       handleQtyIncrease={handleQtyIncrease}
       handleQtyDecrease={handleQtyDecrease}
       />

       <Line/>
       <div className="max-w-[300px] mb-2">
        <Button
        label="Add to Cart"
        onClick={()=>{
          if(!currentUser){
            toast.error("Please log in first to add items to your cart");
            router.push(`/login?next=/product/${product.id}`);
            return;
          }
          handleAddProductToCart(cartProduct);
        }}
        />
       </div>

       </>)}
       
       
     </div>
    </div>
  )
}

export default ProductDetails;