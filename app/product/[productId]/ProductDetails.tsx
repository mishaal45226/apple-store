"use client"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useState } from "react"
import { MdCheckCircle, MdOutlineCached, MdOutlineLocalShipping, MdOutlinePayments, MdOutlineVerified } from "react-icons/md"
import ProductImage from "@/app/components/products/ProductImage"
import SetColor from "@/app/components/products/SetColor"
import SetQuantity from "@/app/components/products/SetQuantity"
import Stars from "@/app/components/Stars"
import Price from "@/app/components/Price"
import { useCart } from "@/hooks/useCart"
import { SafeUser } from "@/types"
import { averageRating, deliveryWindow, isNewArrival, parseSpecs } from "@/utils/catalog"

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
  const router = useRouter();
  const { handleAddProductToCart, cartProducts } = useCart();
  const inCart = cartProducts?.find((item) => item.id === product.id)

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

  const reviews = product.reviews || []
  const rating = averageRating(reviews)
  const { intro, specs } = parseSpecs(product.description)

  const handleColorSelect = useCallback((value:SelectedImgType)=>{
    setCartProduct((prev) => ({...prev, selectedImg: value}));
  },[]);
  const handleQtyIncrease = useCallback(() => {
    setCartProduct((prev) => prev.quantity < 99 ? { ...prev, quantity: prev.quantity + 1 } : prev);
  }, []);
  const handleQtyDecrease = useCallback(() => {
    setCartProduct((prev) => prev.quantity > 1 ? { ...prev, quantity: prev.quantity - 1 } : prev);
  }, []);

  const addToCart = () => handleAddProductToCart(cartProduct)
  const buyNow = () => {
    handleAddProductToCart(cartProduct, { silent: true })
    router.push(currentUser ? "/checkout" : "/login?next=/checkout")
  }

  return (
    <div>
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-14">
      <ProductImage cartProduct={cartProduct} product={product} handleColorSelect={handleColorSelect}/>

      <div className="lg:sticky lg:top-40 lg:self-start">
        <div className="flex flex-wrap items-center gap-2">
          {isNewArrival(product.name) && <span className="chip bg-volt text-white">New</span>}
          <span className="chip bg-mist text-ink-muted">{product.brand}</span>
        </div>
        <h1 className="mt-3 text-display font-bold">{product.name}</h1>
        {intro && <p className="mt-3 max-w-[52ch] text-[17px] leading-relaxed text-ink-muted">{intro}</p>}

        <a href="#reviews" className="mt-4 inline-flex items-center gap-2 text-sm hover:underline">
          <Stars value={rating} size={17}/>
          {reviews.length
            ? <span><b>{rating.toFixed(1)}</b> <span className="text-ink-muted">({reviews.length} {reviews.length === 1 ? "review" : "reviews"})</span></span>
            : <span className="text-ink-muted">No reviews yet</span>}
        </a>

        <div className="mt-6 flex items-end gap-3">
          <Price amount={product.price} className="tabular text-4xl font-extrabold tracking-tight"/>
          <span className="pb-1.5 text-sm text-ink-muted">incl. taxes, free delivery</span>
        </div>

        <div className="mt-7 flex flex-col gap-6 border-t border-line pt-7">
          <SetColor cartProduct={cartProduct} images={product.images} handleColorSelect={handleColorSelect}/>
          <SetQuantity cartProduct={cartProduct} handleQtyIncrease={handleQtyIncrease} handleQtyDecrease={handleQtyDecrease}/>
        </div>

        <div className="mt-7">
          {product.inStock ? (
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-ok"><span className="h-2 w-2 rounded-full bg-ok"/> In stock, ready to ship</p>
          ) : (
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-bad"><span className="h-2 w-2 rounded-full bg-bad"/> Sold out for now</p>
          )}
          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={addToCart} disabled={!product.inStock} className="btn-primary btn-lg flex-1">
              {inCart ? "Add another to cart" : "Add to cart"}
            </button>
            <button type="button" onClick={buyNow} disabled={!product.inStock} className="btn-dark btn-lg flex-1">Buy now</button>
          </div>
          {inCart && (
            <p className="mt-3 flex items-center gap-2 text-sm text-ink-muted">
              <MdCheckCircle className="text-ok" size={18}/>
              {inCart.quantity} in your cart. <Link href="/cart" className="link">View cart</Link>
            </p>
          )}
        </div>

        <ul className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-well border border-line bg-line text-sm sm:grid-cols-2">
          {[
            { icon: MdOutlineLocalShipping, title: "Free delivery", text: `Arrives ${deliveryWindow()}` },
            { icon: MdOutlinePayments, title: "Cash on delivery", text: "Or EasyPaisa, JazzCash, card" },
            { icon: MdOutlineVerified, title: "Official warranty", text: "Genuine, PTA approved" },
            { icon: MdOutlineCached, title: "Easy replacement", text: "If it arrives faulty" },
          ].map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3 bg-white p-4">
              <Icon size={22} className="mt-0.5 shrink-0 text-volt" aria-hidden="true"/>
              <div><div className="font-bold">{title}</div><div className="text-ink-muted">{text}</div></div>
            </li>
          ))}
        </ul>
      </div>

    </div>

      {specs.length > 0 && (
        <section aria-labelledby="specs-heading" className="mt-20">
          <h2 id="specs-heading" className="mb-5 text-display font-bold">Specifications</h2>
          <dl className="grid grid-cols-1 overflow-hidden rounded-well border border-line md:grid-cols-2">
            {specs.map((s, i) => (
              <div key={i} className="grid grid-cols-[minmax(110px,32%)_1fr] gap-4 border-b border-line px-5 py-4 md:[&:nth-child(odd)]:border-r">
                <dt className="text-sm font-bold text-ink-muted">{s.label || "Feature"}</dt>
                <dd className="text-[15px] leading-relaxed">{s.value.split(" | ").map((v, j) => <span key={j} className="block">{v}</span>)}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  )
}

export default ProductDetails;
