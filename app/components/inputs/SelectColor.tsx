"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { MdClose } from "react-icons/md";
import { ImageType } from "../../admin/add-products/AddProductForm";
import SelectImage from "./SelectImage";

interface SelectColorProps{
  item: ImageType,
  addImageToState :(value : ImageType) => void,
  removeImageFromState:(Value: ImageType) => void;
  isProductCreated: boolean
}

// One colour: tick it, then add its photo. A preview shows the photo you picked.
const SelectColor:React.FC<SelectColorProps> = ({ item, addImageToState, removeImageFromState, isProductCreated }) => {
  const [isSelected, setIsSelected] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])
  useEffect(() => {
    if (isProductCreated) { setIsSelected(false); setFile(null) }
  }, [isProductCreated]);

  const handleFileChange = useCallback((value: File) => {
    setFile(value)
    addImageToState({ ...item, image: value })
  }, [addImageToState, item])

  const handleCheck = (checked: boolean) => {
    setIsSelected(checked)
    if (!checked) { setFile(null); removeImageFromState(item) }
  }

  return (
    <div className={`rounded-field border p-3 transition ${isSelected ? "border-volt bg-volt-50/50" : "border-line"}`}>
      <label className="flex cursor-pointer items-center gap-3">
        <input type="checkbox" checked={isSelected} onChange={(e) => handleCheck(e.target.checked)} className="h-4 w-4 accent-volt"/>
        <span className="h-6 w-6 rounded-full ring-1 ring-inset ring-black/15" style={{ background: item.colorCode }} aria-hidden="true"/>
        <span className="text-sm font-bold">{item.color}</span>
        {isSelected && !file && <span className="ml-auto text-xs font-semibold text-warn">Needs a photo</span>}
      </label>
      {isSelected && !file && <div className="mt-3"><SelectImage item={item} handleFileChange={handleFileChange}/></div>}
      {file && preview && (
        <div className="mt-3 flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt={`${item.color} preview`} className="h-14 w-14 rounded-xl bg-white object-contain p-1 ring-1 ring-line"/>
          <span className="min-w-0 flex-1 truncate text-xs text-ink-muted">{file.name}</span>
          <button type="button" onClick={() => { setFile(null); removeImageFromState(item) }} aria-label={`Remove ${item.color} photo`}
            className="grid h-8 w-8 place-items-center rounded-full text-ink-muted hover:bg-bad-soft hover:text-bad">
            <MdClose size={18}/>
          </button>
        </div>
      )}
    </div>
  )
}

export default SelectColor
