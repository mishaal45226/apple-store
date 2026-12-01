'use client';

import { useState,useEffect,useCallback } from "react";
import Heading from "@/app/components/Heading";
import CustomCheckBox from "@/app/components/inputs/CustomCheckBox";
import { FieldValues, SubmitHandler, useForm } from 'react-hook-form';
import { Categories } from "@/utils/Categories";
import CategoryInput from "@/app/components/inputs/CategoryInput";
import { colors } from "@/utils/Colors";
import SelectColor from "@/app/components/inputs/SelectColor";
import { toast } from "react-hot-toast";
import Input from "@/app/components/inputs/Input";
import TextArea from "@/app/components/inputs/TextArea";
import Button from "@/app/components/Button";
import axios from "axios";
import { useRouter } from "next/navigation";
import { error } from "console";





export type ImageType = {
  color:string,
  colorCode: string,
  image: File | null,
}
export type UploadedImageType = {
  color:string,
  colorCode: string,
  image: string,
}



// Resizes an image in the browser and returns it as a small JPEG data URL
const fileToResizedDataUrl = (file: File, maxSize = 600, quality = 0.7): Promise<string> =>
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

const AddProductForm = () => {
  const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [images,setImages] = useState<ImageType[]|null>();
    const [isProductCreated, setIsProductCreated] = useState(false);
    // REACT HOOK FORM WORKING
    const { register, handleSubmit,setValue,watch,reset,formState:{errors} } = useForm<FieldValues>({
      defaultValues:{
        name: "",
        description: "",
        brand: "Apple",
        category: "",
        inStock: false,
        images: [],
        price: "",
      }
    });
    
        
        const onSubmit :SubmitHandler<FieldValues> = async (data) => {
          console.log("data",data);
          let uploadedImages:UploadedImageType[] = []

          if(!data.category){
            return toast.error("Category is not selected");
          }
          if(!data.images || data.images.length === 0){
            return toast.error("No selected image")
          }

          const handleImageUploads = async () => {
            toast('Creating Product, Please wait...')
            try {
              for (const item of data.images) {
                if (item.image) {
                  const dataUrl = await fileToResizedDataUrl(item.image);
                  uploadedImages.push({ ...item, image: dataUrl });
                }
              }
              return true;
            } catch (error) {
              console.log("Error handling image uploads", error)
              toast.error((error as any)?.message || 'An error in handling image upload')
              return false;
            }
          };
          const uploadOk = await handleImageUploads();
          if (!uploadOk) return;
          const productData ={...data, images:uploadedImages}
          console.log("productData", productData);
          axios.post('/api/product', productData).then(() => {
            toast.success("Product was Created");
            setIsProductCreated(true);
            router.refresh();
          }).catch((error) => {
            toast.error('Something went wrong to save data into MongoDB')
          }).finally(() =>{
            setIsLoading(false);
          })
        };

  
      useEffect(() => {
        setCustomValue('images', images)
      }, [images]);

      useEffect(()=>{
        if(isProductCreated){
          reset();
          setImages(null);
          setIsProductCreated(false);
        }
      },[isProductCreated])
      // Here, watch('category') retrieves the current value of the 'category' field from the form state managed by React Hook Form.
      const category = watch('category');
      const setCustomValue = (id:string , value:any) => {
        setValue(id, value,{
          shouldValidate: true,
          shouldDirty: true,
          shouldTouch: true
        });
      };

      const addImageToState = useCallback((value:ImageType) => {
          setImages((prev) =>{
          if(!prev){
            return[value];
          }
          return[...prev,value];
          });
        }, [], )

      const removeImageFromState = useCallback((value: ImageType) => {
          setImages((prev) => {
            if(prev){
              const filteredImages = prev.filter((item) => item.color !== value.color)
            }
            return prev;
          })
        },
        [],
      )
      
  return <>
  <Heading title="Add a Product" center />
    <Input 
    id="name"
    label="Name"
    disabled={isLoading}
    register={register}
    errors={errors}
    required
    />
    <Input 
    id="price"
    label="Price (PKR)"
    disabled={isLoading}
    register={register}
    errors={errors}
    required
    type="number"
    />
    <Input 
    id="brand"
    label="Brand"
    disabled={isLoading}
    register={register}
    errors={errors}
    required
    />
    <TextArea 
    id="description"
    label="Description"
    disabled={isLoading}
    register={register}
    errors={errors}
    required
    />
    <CustomCheckBox id="inStock" register={register} label="This Product is in stock"/>
    <div className="w-full font-medium">
      <div className="mb-2 font-semibold">Select a Category</div>
      <div className=" grid grid-cols-2 md:grid-cols-3 max-h[50vh] overflow-y-auto gap-3">
       {Categories.map((item) =>{
        if(item.label === 'All'){
          return null;
        }
        return(
         <div key={item.label} className="col-span ">
        <CategoryInput 
        onClick={(category) => setCustomValue('category',category)}
        selected={category === item.label}
        icon={item.icon}
        label={item.label}
        />
        </div>
        );
       })}
      </div>
    </div>
    <div className="w-full flex flex-col flex-wrap gap-4">
      <div>
      <div className="font-bold">
      Select the available product colors and upload their images.
      </div>
      <div className="text-sm text-rose-700">
      You must upload image for each of the color selected otherwise your seclection will be ignore
      </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
         {colors.map((item, index) =>{
         return <SelectColor key={index} item={item} addImageToState={addImageToState} removeImageFromState={removeImageFromState}
         isProductCreated= {false}
         />
         })}
      </div>
    </div>
    <Button label={isLoading?"Loading...":"Add Product"}
    onClick={handleSubmit(onSubmit)}
    />
  </>
}

export default AddProductForm;