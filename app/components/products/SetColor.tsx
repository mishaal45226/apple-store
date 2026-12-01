'use client'

import { CartProductType, SelectedImgType } from "@/app/product/[productId]/ProductDetails"

interface SetColorProps{
    images: SelectedImgType[],
    cartProduct: CartProductType,
    handleColorSelect: (value: SelectedImgType) => void
}

// Colour choice shown as named swatches: you see the colour AND read its name.
const SetColor:React.FC<SetColorProps> = ({images, cartProduct, handleColorSelect}) => {
  if (!images?.length) return null
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-bold">
        Colour: <span className="font-semibold text-ink-muted">{cartProduct.selectedImg.color}</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {images.map((image) => {
          const active = cartProduct.selectedImg.color === image.color
          return (
            <label
              key={image.color}
              className={`flex cursor-pointer items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3.5 text-sm font-semibold transition
                ${active ? "border-ink bg-ink text-white" : "border-line hover:border-ink/40"}`}
            >
              <input type="radio" name="colour" className="sr-only" checked={active} onChange={() => handleColorSelect(image)}/>
              <span className="h-6 w-6 rounded-full ring-1 ring-inset ring-black/10" style={{ background: image.colorCode }} aria-hidden="true"/>
              {image.color}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

export default SetColor
