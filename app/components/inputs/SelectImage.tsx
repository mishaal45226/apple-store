"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { MdOutlineAddPhotoAlternate } from "react-icons/md";
import { ImageType } from "../../admin/add-products/AddProductForm";

interface SelectImageProps{
  item?: ImageType;
  handleFileChange:(value:File) => void
}

// Drop a photo here or click to choose one. JPG, PNG or WEBP.
const SelectImage:React.FC<SelectImageProps> = ({item, handleFileChange}) => {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) handleFileChange(acceptedFiles[0])
  }, [handleFileChange])
  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    multiple: false,
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.webp'] },
  });

  return (
    <div>
      <div {...getRootProps()} className={`flex cursor-pointer items-center justify-center gap-2 rounded-field border-2 border-dashed px-3 py-3 text-sm font-semibold transition
        ${isDragActive ? "border-volt bg-volt-50 text-volt" : "border-line text-ink-muted hover:border-volt-300 hover:text-ink"}`}>
        <input {...getInputProps()} aria-label={`Photo for ${item?.color}`}/>
        <MdOutlineAddPhotoAlternate size={20} aria-hidden="true"/>
        {isDragActive ? "Drop the photo here" : `Add ${item?.color} photo`}
      </div>
      {fileRejections.length > 0 && <p className="field-error">Use a JPG, PNG or WEBP image</p>}
    </div>
  )
}

export default SelectImage;
