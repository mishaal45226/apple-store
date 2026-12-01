"use client";
import { IconType } from "react-icons/lib";


interface CategoryInputProps{
selected? : boolean;
label: string;
icon:IconType;
onClick: (value:string) => void;
}

const CategoryInput:React.FC<CategoryInputProps> = ({selected, label, icon: Icon ,onClick}) => {
  return (
    // The component itself is structured as a clickable div that shows the icon and label of the category., 
    // if you have multiple instances of CategoryInput components, each with its own label, the onClick handler will pass the specific label of the clicked category to the function specified by the parent component:
    <div onClick={() => onClick(label)} className={`rounded-xl border-2 p-4 flex flex-col items-center gap-2 hover:purple-slate-500 transition cursor-pointer 
    ${selected ? "border-purple-500" : "border-slate-200"}
    `}>
        <Icon size={30}/>
        <div className="font-mrdium">{label}</div>
    </div>
  )
}

export default CategoryInput