'use client'

import { useRouter } from "next/navigation"
import queryString from "query-string";
import { FieldValues, SubmitHandler, useForm } from "react-hook-form"

const SearchBar = () => {

  const router = useRouter();
  const {register, handleSubmit,reset,formState:{errors}}= useForm<FieldValues>({
    defaultValues:{
      searchTerm:''
    },
  })

  const onSubmit:SubmitHandler<FieldValues> = async(data) =>{
    if(!data.searchTerm) return router.push('/');

    const url = queryString.stringifyUrl({
    
      url:'/',
      query:{
        searchTerm: data.searchTerm
      }
    },{skipNull:true})
    router.push(url)
    reset();
  }

  return (
    <div
    className="flex items-center">
        <input
        {...register('searchTerm')}
        placeholder="Search Here..."
        type="text"
        autoComplete="off"
        className="p-2 border border-slate-300 rounded-l-md  focus:outline-none focus:border-purple-800 focus:border-[0.5px] w-80"
        />
       <button className="bg-purple-700 hover:opacity-80 text-white p-2 rounded-r-md" onClick={handleSubmit(onSubmit)}> Search</button>
    </div>
  )
}

export default SearchBar