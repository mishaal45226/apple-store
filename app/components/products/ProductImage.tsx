"use client";

import Image from "next/image";
import { useState } from "react";
import { CartProductType, SelectedImgType } from "@/app/product/[productId]/ProductDetails";

interface ProductImageProps{
 cartProduct:CartProductType,
 product:any,
 handleColorSelect: (value: SelectedImgType) => void
}

// Large photo plus one thumbnail per colour. Clicking a thumbnail also selects that colour,
// so the photo and the selected colour always match.
const ProductImage:React.FC<ProductImageProps> = ({cartProduct, product, handleColorSelect}) => {
  const images: SelectedImgType[] = product.images || []
  const hasMany = images.length > 1
  // some catalogue photos are very small (under 400px); show those smaller so they stay sharp
  const [lowRes, setLowRes] = useState<Record<string, boolean>>({})
  const current = cartProduct.selectedImg.image || "/placeholder.svg"

  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row">
      {hasMany && (
        <div className="-m-1 flex gap-3 overflow-x-auto p-1 md:flex-col" role="group" aria-label="Colours">
          {images.map((image) => {
            const active = cartProduct.selectedImg.color === image.color
            return (
              <button
                type="button"
                key={image.color}
                onClick={() => handleColorSelect(image)}
                aria-label={`Show ${image.color}`}
                aria-pressed={active}
                className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-field bg-mist transition
                  ${active ? "ring-2 ring-volt ring-offset-2" : "opacity-80 hover:opacity-100"}`}
              >
                <Image src={image.image} alt="" fill sizes="80px" className="photo-blend object-contain p-2"/>
              </button>
            );
          })}
        </div>
      )}
      {/* The square photo sits inside a plain wrapper. A square-ratio box placed directly in a flex row
          gets stretched taller than it is wide by the browser and overlapped the specs below. */}
      <div className="min-w-0 md:flex-1">
      <div className="relative aspect-square w-full overflow-hidden rounded-panel bg-mist">
        <Image
          key={cartProduct.selectedImg.image}
          src={current}
          onLoad={(e) => {
            const w = (e.currentTarget as HTMLImageElement).naturalWidth
            if (w && w < 400) setLowRes((m) => ({ ...m, [current]: true }))
          }}
          alt={`${cartProduct.name}${cartProduct.selectedImg.color ? ` in ${cartProduct.selectedImg.color}` : ""}`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 55vw"
          className={`photo-blend animate-pop-in object-contain ${lowRes[current] ? "p-[24%]" : "p-[10%]"}`}
        />
        {cartProduct.selectedImg.color && (
          <span className="absolute bottom-4 left-4 rounded-full bg-white/80 px-3 py-1.5 text-[13px] font-bold backdrop-blur">{cartProduct.selectedImg.color}</span>
        )}
      </div>
      </div>
    </div>
  )
}

export default ProductImage;
