import React from 'react'
import { IconType } from 'react-icons/lib'

interface AdminNavItemProps{
selected?: boolean,
icon: IconType,
label: string,

}
const AdminNavItem:React.FC<AdminNavItemProps> = ({selected, icon:Icon,label}) => {
  return (
    <div className={`flex items-center justify-center text-center gap-1 p-2 border-b-2 hover:text-purple-700 transition cursor-pointer ${selected ? 'border-b-purple-700 text-purple-700 ' : 'border-transparent'}`}>
     <Icon size={20}/>
     <div className='font-medium text-md text-center break-normal'>{label}</div>
    </div>
  )
}

export default AdminNavItem