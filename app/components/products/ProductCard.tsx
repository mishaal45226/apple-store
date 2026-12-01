"use client"
import Price from "@/app/components/Price"
import { truncateText } from "@/utils/truncateText"
import Stars from "@/app/components/Stars"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { toast } from "react-hot-toast"
import { SafeUser } from "@/types"

interface ProductCardProps{
 data:any
 currentUser: SafeUser | null
}

const ProductCard:React.FC<ProductCardProps> = ({data, currentUser}) => {

  const router = useRouter();
  const reviews = data.reviews || [];
  // average rating for a product based on the ratings provided in its associated reviews.
  const productRating = reviews.length
    ? reviews.reduce((acc:number, item:any) => item.rating + acc, 0 ) / reviews.length
    : 0

  const handleOpen = () => {
    if(!currentUser){
      toast.error("Please log in first to view and buy products")
      router.push(`/login?next=/product/${data.id}`)
      return
    }
    router.push(`/product/${data.id}`)
  }

  return (
    <div
    onClick={handleOpen}
    className="group col-span-1 cursor-pointer bg-white border border-slate-200 rounded-xl p-3 shadow-sm transition hover:shadow-lg hover:-translate-y-1 text-center text-sm">
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-slate-50">
        <Image
          fill
          src={data.images?.[0]?.image || "/placeholder.svg"}
          alt={data.name}
          sizes="(max-width: 768px) 50vw, 20vw"
          className="object-contain p-2 transition group-hover:scale-105"
        />
        {!data.inStock && (
          <span className="absolute top-2 left-2 bg-rose-600 text-white text-xs font-medium px-2 py-1 rounded-full">Out of stock</span>
        )}
      </div>
      <div className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-purple-600">{data.brand}</div>
      <div className="mt-1 font-medium text-slate-800 min-h-[2.5rem]">
        {truncateText(data.name)}
      </div>
      <div className="flex items-center justify-center gap-1 mt-1">
        <Stars value={productRating} size={16}/>
        <span className="text-xs text-slate-500">({reviews.length})</span>
      </div>
      <div className="mt-2 text-lg font-bold text-purple-800">
        <Price amount={data.price}/>
      </div>
      <div className="mt-1 text-xs text-slate-500">
        {currentUser ? "View details" : "Log in to buy"}
      </div>
    </div>
  )
}

export default ProductCard
