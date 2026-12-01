'use client';

import { useState, useEffect, useCallback, useMemo } from "react";
import { FieldValues, SubmitHandler, useForm } from 'react-hook-form';
import { toast } from "react-hot-toast";
import axios from "axios";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MdErrorOutline } from "react-icons/md";
import { Categories, categoryName } from "@/utils/Categories";
import { colors } from "@/utils/Colors";
import { formatPrice } from "@/utils/formatPrice";
import CategoryInput from "@/app/components/inputs/CategoryInput";
import SelectColor from "@/app/components/inputs/SelectColor";
import Input from "@/app/components/inputs/Input";
import TextArea from "@/app/components/inputs/TextArea";
import AdminHeader from "@/app/components/admin/AdminHeader";

export type ImageType = {
  color: string,
  colorCode: string,
  image: File | null,
}
export type UploadedImageType = {
  color: string,
  colorCode: string,
  image: string,
}

// Resizes an image in the browser and returns it as a small JPEG data URL
const fileToResizedDataUrl = (file: File, maxSize = 800, quality = 0.8): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the file'));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('Could not load the image'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas not supported'));
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });

const Section = ({ title, text, children }: { title: string; text?: string; children: React.ReactNode }) => (
  <section className="rounded-well bg-white p-6 ring-1 ring-line">
    <h2 className="font-display text-xl font-bold">{title}</h2>
    {text && <p className="mt-1 text-sm text-ink-muted">{text}</p>}
    <div className="mt-5">{children}</div>
  </section>
)

const AddProductForm = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [images, setImages] = useState<ImageType[] | null>(null);
  const [isProductCreated, setIsProductCreated] = useState(false);
  const [extraErrors, setExtraErrors] = useState<{ category?: string; images?: string }>({})

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<FieldValues>({
    defaultValues: { name: "", description: "", brand: "Apple", category: "", inStock: true, images: [], price: "" }
  });

  const setCustomValue = useCallback((id: string, value: any) => {
    setValue(id, value, { shouldValidate: true, shouldDirty: true, shouldTouch: true });
  }, [setValue]);

  useEffect(() => { setCustomValue('images', images) }, [images, setCustomValue]);

  useEffect(() => {
    if (isProductCreated) {
      reset();
      setImages(null);
      const t = setTimeout(() => setIsProductCreated(false), 50)
      return () => clearTimeout(t)
    }
  }, [isProductCreated, reset])

  const category = watch('category');
  const name = watch('name');
  const price = watch('price');
  const inStock = watch('inStock');

  const addImageToState = useCallback((value: ImageType) => {
    setImages((prev) => [...(prev || []).filter((i) => i.color !== value.color), value]);
    setExtraErrors((e) => ({ ...e, images: undefined }))
  }, [])

  // (this used to keep removed photos by mistake; it now really removes them)
  const removeImageFromState = useCallback((value: ImageType) => {
    setImages((prev) => (prev ? prev.filter((item) => item.color !== value.color) : prev));
  }, [])

  const previewUrl = useMemo(() => {
    const first = images?.find((i) => i.image)
    return first?.image ? URL.createObjectURL(first.image) : null
  }, [images])

  const onSubmit: SubmitHandler<FieldValues> = async (data) => {
    const problems: typeof extraErrors = {}
    if (!data.category) problems.category = "Choose a category"
    if (!data.images || data.images.filter((i: any) => i.image).length === 0) problems.images = "Tick at least one colour and add its photo"
    setExtraErrors(problems)
    if (Object.keys(problems).length) {
      document.getElementById(problems.category ? "category-group" : "colours-group")?.scrollIntoView({ behavior: "smooth", block: "center" })
      return
    }

    setIsLoading(true)
    try {
      const uploadedImages: UploadedImageType[] = []
      for (const item of data.images) {
        if (item.image) uploadedImages.push({ ...item, image: await fileToResizedDataUrl(item.image) });
      }
      await axios.post('/api/product', { ...data, images: uploadedImages })
      toast.success(`${data.name} added to the shop`);
      setIsProductCreated(true);
      router.refresh();
    } catch (error: any) {
      toast.error(error?.message?.includes("image") ? error.message : "The product couldn't be saved. Check the details and try again.")
    }
    setIsLoading(false)
  };

  const selectedCount = images?.filter((i) => i.image).length || 0

  return (
    <div>
      <AdminHeader title="Add a product" text="Fill in the details, pick the colours you sell and add a photo for each. The preview shows how it will look in the shop.">
        <Link href="/admin/manage-products" className="btn-outline">Cancel</Link>
      </AdminHeader>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-6">
          <Section title="Basic details">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <Input id="name" label="Product name" placeholder="e.g. iPhone 18 Pro" disabled={isLoading} register={register} errors={errors} required errorText="Enter the product name"/>
              </div>
              <Input id="price" label="Price in rupees" type="number" min={1} placeholder="e.g. 565000" disabled={isLoading} register={register} errors={errors} required hint="Numbers only, no commas" errorText="Enter a price above 0"/>
              <div>
                <label htmlFor="brand" className="field-label">Brand</label>
                <input id="brand" className="input" value="Apple" readOnly aria-describedby="brand-hint"/>
                <p id="brand-hint" className="field-hint">This shop sells Apple products only</p>
              </div>
              <div className="md:col-span-2">
                <TextArea id="description" label="Description" disabled={isLoading} register={register} errors={errors} required
                  placeholder={"One line about the product.\n\nKey specifications\n• Display: ...\n• Chip: ..."}
                  hint="Start with one short line. Lines that start with • and contain ':' appear as a specifications table."
                  errorText="Write a short description"/>
              </div>
            </div>
          </Section>

          <Section title="Category">
            <div id="category-group" role="radiogroup" aria-label="Category" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {Categories.filter((c) => c.label !== 'All').map((item) => (
                <CategoryInput key={item.label} onClick={(c) => { setCustomValue('category', c); setExtraErrors((e) => ({ ...e, category: undefined })) }}
                  selected={category === item.label} icon={item.icon} label={item.label} name={item.name}/>
              ))}
            </div>
            {extraErrors.category && <p className="field-error"><MdErrorOutline/>{extraErrors.category}</p>}
          </Section>

          <Section title="Colours and photos" text="Tick each colour you sell and add one photo for it. Colours without a photo are not saved.">
            <div id="colours-group" className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {colors.map((item) => (
                <SelectColor key={item.color} item={item} addImageToState={addImageToState} removeImageFromState={removeImageFromState} isProductCreated={isProductCreated}/>
              ))}
            </div>
            {extraErrors.images && <p className="field-error"><MdErrorOutline/>{extraErrors.images}</p>}
          </Section>
        </div>

        <aside className="flex h-fit flex-col gap-4 xl:sticky xl:top-8">
          <div className="rounded-well bg-white p-5 ring-1 ring-line">
            <p className="text-sm font-bold text-ink-muted">Shop preview</p>
            <div className="relative mt-3 aspect-square overflow-hidden rounded-well bg-mist">
              {previewUrl
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={previewUrl} alt="" className="photo-blend h-full w-full object-contain p-[12%]"/>
                : <div className="grid h-full place-items-center px-6 text-center text-sm text-ink-faint">Your first photo appears here</div>}
              {!inStock && <span className="chip absolute left-3 top-3 bg-ink text-white">Sold out</span>}
            </div>
            <p className="mt-3 text-[15px] font-bold">{name || "Product name"}</p>
            <p className="text-xs text-ink-muted">{category ? categoryName(category) : "No category yet"}, {selectedCount} {selectedCount === 1 ? "colour" : "colours"}</p>
            <p className="tabular mt-2 text-lg font-extrabold">{Number(price) > 0 ? formatPrice(Number(price)) : "Rs —"}</p>
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-well bg-white p-5 ring-1 ring-line">
            <span><span className="block font-bold">In stock</span><span className="text-sm text-ink-muted">Customers can buy it right away</span></span>
            <input type="checkbox" {...register("inStock")} className="h-5 w-5 accent-volt"/>
          </label>

          <button type="submit" className="btn-primary btn-lg w-full" disabled={isLoading}>
            {isLoading ? "Saving product…" : "Add product to shop"}
          </button>
        </aside>
      </form>
    </div>
  )
}

export default AddProductForm;
