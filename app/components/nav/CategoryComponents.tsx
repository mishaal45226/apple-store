"use client"
import { IconType } from "react-icons/lib";
import {useCallback } from "react"
import { useRouter} from "next/navigation";
import queryString from "query-string";
import { useSearchParams } from "next/dist/client/components/navigation";


interface CategoryComponentsProps{
label:string;
icon:IconType;
selected?: boolean
}

const CategoryComponents:React.FC<CategoryComponentsProps> = ({label, icon:Icon, selected}) => {
 
    const router = useRouter();
    const params = useSearchParams();

    const handleCick = useCallback(() => {
      if(label === 'All'){
        router.push('/')
      }else{
        let currentQuery = {};

        if(params){
            currentQuery = queryString.parse(params.toString())
        }
        const updatedQuery:any = {
            ...currentQuery,
            category: label
        }
        const url = queryString.stringifyUrl(
            {
            url: '/',
            query: updatedQuery
            },
            {
                skipNull:true
            }
        )
         router.push(url);
      }
    },
    [label, params, router],)
  

  return (
    <div onClick={handleCick}
    className={`flex items-center justify-center text-center gap-1 p-2 border-b-2 hover:text-purple-700 transition cursor-pointer 
    ${selected?"border-b-purple-800 text-purple-800" : "border-transparent text-slate-500"}
    `}>
        <Icon size={20}/>
        <div className=" font-medium text-sm">{label}</div>
    </div>
  )
}

export default CategoryComponents