"use client"
import Image from "next/image"
import Link from "next/link"
import { MdAddShoppingCart, MdCheck } from "react-icons/md"
import Price from "@/app/components/Price"
import Stars from "@/app/components/Stars"
import { SafeUser } from "@/types"
import { useCart } from "@/hooks/useCart"
import { averageRating, isNewArrival, productTagline } from "@/utils/catalog"

interface ProductCardProps{
 data:any
 currentUser?: SafeUser | null
 priority?: boolean
}

// One product in a grid. The whole card opens the product; "Add to cart" adds the first colour directly.
const ProductCard:React.FC<ProductCardProps> = ({data, priority}) => {
  const { handleAddProductToCart, cartProducts } = useCart()
  const reviews = data.reviews || []
  const rating = averageRating(reviews)
  const images: any[] = data.images || []
  const first = images[0]?.image || "/placeholder.svg"
  const second = images[1]?.image
  const inCart = !!cartProducts?.some((p) => p.id === data.id)
  const tagline = productTagline(data.description)
  const isNew = isNewArrival(data.name)
  const topRated = reviews.length >= 2 && rating >= 4.5

  const quickAdd = () => {
    const img = images[0] ?? { color: "", colorCode: "", image: "/placeholder.svg" }
    handleAddProductToCart({
      id: data.id,
      name: data.name,
      description: data.description,
      category: data.category,
      brand: data.brand,
      selectedImg: { color: img.color, colorCode: img.colorCode, image: img.image },
      quantity: 1,
      price: data.price,
    })
  }

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-square overflow-hidden rounded-well bg-mist">
        <Image
          fill
          priority={priority}
          src={first}
          alt=""
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className={`photo-blend object-contain p-[12%] transition duration-500 group-hover:scale-[1.04] ${second ? "group-hover:opacity-0" : ""}`}
        />
        {second && (
          <Image
            fill
            src={second}
            alt=""
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="photo-blend object-contain p-[12%] opacity-0 transition duration-500 group-hover:scale-[1.04] group-hover:opacity-100"
          />
        )}
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {!data.inStock && <span className="chip bg-ink text-white">Sold out</span>}
          {data.inStock && isNew && <span className="chip bg-volt text-white">New</span>}
          {topRated && <span className="chip bg-white text-ink">Top rated</span>}
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-3.5">
        {images.length > 1 && (
          <div className="mb-2 flex items-center gap-1.5" aria-label={`Available in ${images.length} colours`}>
            {images.slice(0, 5).map((img: any) => (
              <span key={img.color} title={img.color} className="h-3.5 w-3.5 rounded-full ring-1 ring-ink/15" style={{ background: img.colorCode }}/>
            ))}
            {images.length > 5 && <span className="text-xs font-semibold text-ink-muted">+{images.length - 5}</span>}
          </div>
        )}
        <h3 className="font-sans text-[15px] font-bold leading-snug text-ink">
          {/* the link stretches over the whole card */}
          <Link href={`/product/${data.id}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-well focus-visible:after:ring-4 focus-visible:after:ring-volt/40">
            {data.name}
          </Link>
        </h3>
        {tagline && <p className="mt-1 line-clamp-1 text-[13px] text-ink-muted">{tagline}</p>}
        <div className="mt-2 flex items-center gap-1.5 text-xs text-ink-muted">
          {reviews.length ? (
            <>
              <Stars value={rating} size={13}/>
              <span className="font-semibold text-ink">{rating.toFixed(1)}</span>
              <span>({reviews.length})</span>
            </>
          ) : <span>No reviews yet</span>}
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <Price amount={data.price} className="tabular whitespace-nowrap text-[15px] font-extrabold tracking-tight sm:text-[17px]"/>
          {data.inStock ? (
            <button
              type="button"
              onClick={quickAdd}
              aria-label={`Add ${data.name} to cart`}
              className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center gap-1.5 rounded-full text-[13px] font-bold transition sm:w-auto sm:px-3.5
                ${inCart ? "bg-ok-soft text-ok" : "bg-ink text-white hover:bg-volt"}`}
            >
              {inCart ? <MdCheck size={17}/> : <MdAddShoppingCart size={17}/>}
              <span className="hidden sm:inline">{inCart ? "In cart" : "Add"}</span>
            </button>
          ) : (
            <span className="text-[13px] font-semibold text-ink-faint">Unavailable</span>
          )}
        </div>
      </div>
    </article>
  )
}

export default ProductCard
