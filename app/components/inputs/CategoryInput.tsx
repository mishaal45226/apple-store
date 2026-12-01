"use client";
import { IconType } from "react-icons";

interface CategoryInputProps{
  selected? : boolean;
  label: string;
  name?: string;
  icon: IconType;
  onClick: (value:string) => void;
}

// A category shown as a big selectable card (radio behaviour, keyboard accessible).
const CategoryInput:React.FC<CategoryInputProps> = ({ selected, label, name, icon: Icon, onClick }) => {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={!!selected}
      onClick={() => onClick(label)}
      className={`flex w-full flex-col items-center gap-2 rounded-field border-2 p-4 text-sm font-bold transition
        ${selected ? "border-volt bg-volt-50 text-volt" : "border-line text-ink hover:border-volt-300"}`}
    >
      <Icon size={28} aria-hidden="true"/>
      {name || label}
    </button>
  )
}

export default CategoryInput
