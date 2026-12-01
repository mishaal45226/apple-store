"use client"

import { Product } from "@prisma/client"
import {DataGrid, GridColDef} from '@mui/x-data-grid'
import { formatPrice } from "@/utils/formatPrice"
import Heading from "@/app/components/Heading"
import Status from "@/app/components/Status"
import { MdCached, MdClose, MdDelete, MdDone, MdRemoveRedEye } from "react-icons/md"
import ActionBtn from "@/app/components/ActionBtn"
import { useCallback } from "react"
import axios from "axios"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import { deleteObject, getStorage, ref } from "firebase/storage"
import firebaseApp from "@/libs/firebase"


interface ManageProductsClientProps{
    products: Product[]
}


const ManageProductsClient:React.FC<ManageProductsClientProps> = ({products}) => {

    const router = useRouter();
    const storage = getStorage(firebaseApp);
    let rows:any = [];
  if(products){
   rows = products.map((product) => {
    return{
        id: product.id,
        name: product.name,
        price:formatPrice (product.price),
        reviewCount: ((product as any).reviews || []).length,
        avgRating: ((product as any).reviews || []).length
          ? (((product as any).reviews as any[]).reduce((a:number, r:any) => a + r.rating, 0) / ((product as any).reviews as any[]).length).toFixed(1)
          : '0',
        category: product.category,
        brand: product.brand,
        inStock: product.inStock,
        images:product.images,
    };
   });
  }
 
  const columns:GridColDef[] = [
    {
        field:'id', headerName:'ID', width:220
    },
    {
        field:'name', headerName:'Name', width:220
    },
    {
        field:'price', headerName:'Price (PKR)', width:100, renderCell:(params)=>{
            return(<div className="font-bold text-purple-900">{params.row.price}</div>)
        }
    },
    {
        field:'rating', headerName:'Rating', width:140, renderCell:(params)=>{
            return(<div>{params.row.reviewCount ? `${params.row.avgRating} / 5 (${params.row.reviewCount})` : 'No reviews'}</div>)
        }
    },
    {
        field:'category', headerName:'Category', width:100
    },
    {
        field:'brand', headerName:'Brand', width:100
    },
    {
        field:'inStock', headerName:'inStock', width:120 ,renderCell:(params)=>{
            return(<div>{params.row.inStock === true ? (<Status text="in stock" icon={MdDone} bg="bg-yellow-200" color="text-purple-800"/>) :(<Status text="Out of stock" icon={MdClose} bg="bg-rose-200" color="text-rose-700"/>) }</div>)
        }
    },
    {
        field:'actions', headerName:'Actions', width:200 , renderCell:(params)=>{
            return(<div className="flex justify-between gap-4 w-full"> 
            <ActionBtn icon={MdCached} onClick={() => {
                 handleToggleStock(params.row.id, params.row.inStock);
            }}
            />
            <ActionBtn icon={MdDelete} onClick={() => {HandleDelete(params.row.id, params.row.images )}}/>
            <ActionBtn icon={MdRemoveRedEye} onClick={() => {
                router.push(`/product/${params.row.id}`);
            }}/>
            </div>)
        }
    },
  ]

  const handleToggleStock = useCallback((id:string, inStock:boolean)=>{
  axios.put('/api/product',{
    id,
    inStock: !inStock
  }).then((res) => {
    toast.success("Product Status Changed")
    router.refresh();
  }).catch((err)=>{
    toast.error("Opps Something went wrong")
    console.log(err);
  })
  },[])

  const HandleDelete = useCallback(async(id:string, images:any[])=>{
  toast('Deleting Product Please Wait! ')
  
  const handleImageDelete = async() => {
    try {
        
        for(const item of images){
            if(item.image && !String(item.image).startsWith('/')){
                const imageRef = ref(storage, item.image)
                await deleteObject(imageRef);
                console.log("img deleted" , item.image)
            }
        }

    } catch (error) {
        return console.log("Deleting Image error", error)
    }
  }

  await handleImageDelete()

  axios.delete(`/api/product/${id}`).then((res)=>{
  toast.success("Product Deleted");
  router.refresh();
  }).catch((err)=>{
      toast.error("Error in deleting product");
      console.log(err);
  })
  },[])

  return (
    <div className="max-w-[1150px] m-auto text-xl">
        <div className="mb-4 mt-8 text-purple-800">
            <Heading title="Manage Products" center/>
        </div>
        <div style={{height: 600 , width: "100%"}}>
        <DataGrid
       rows={rows}
       columns={columns}
       initialState={{
       pagination: {
       paginationModel: { page: 0, pageSize: 5 },
      },
     }}
     pageSizeOptions={[5, 10]}
     checkboxSelection
     disableRowSelectionOnClick
     />
        </div>
        
    </div>
  )
}

export default ManageProductsClient