"use client";

import { Avatar } from "@mui/material";
import Link from "next/link";
import { useCallback, useState } from "react";
import { AiFillCaretDown } from "react-icons/ai";
import NavDropdown from "./NavDropdown";
import { signOut } from "next-auth/react";
import BackDrop from "./BackDrop";
import { SafeUser } from "@/types";

interface UserMenu{
    currentUser: SafeUser | null 
}

const UserMenu:React.FC<UserMenu> = ({currentUser}) => {
    const [isOpen, setIsOpen] = useState(false)

    const toggleOpen = useCallback(()=>{
        // cnvrt true into false and false into true
    setIsOpen((prev) => !prev);

    },[])
  return (
    <>
        <div className="relative z-30">
    <div onClick={toggleOpen} className="p-1 border-[1px] border-slate-400 flex flex-row items-center gap-1 rounded-full hover:shadow-md transition text-slate-700 cursor-pointer">
    {currentUser?.name && (
        <span className="hidden md:inline text-sm font-medium pl-2">
            Hi, {currentUser.name.split(" ")[0]}
        </span>
    )}
    <Avatar src={currentUser?.image || undefined} />
        <AiFillCaretDown/>
    </div>
    {isOpen && (
        <div className="absolute rounded-md shadow-md w-[170px] bg-white overflow-hidden right-0 top-12 text-sm flex flex-col cursor-pointer">
            {currentUser? <div>
                <Link href="/account">
                <NavDropdown onClick={toggleOpen}>
                    My Account
                </NavDropdown>
                </Link>
                <Link href="/orders">
                <NavDropdown onClick={toggleOpen}>
                    Your Orders
                </NavDropdown>
                </Link>
                {currentUser.role === 'ADMIN' && (
                <Link href="/admin">
                <NavDropdown onClick={toggleOpen}>
                    Admin Dashboard
                </NavDropdown>
                </Link>
                )}
                <hr/>
                <NavDropdown onClick={()=>{
                    toggleOpen();
                    signOut({ callbackUrl: "/" });
                }}>
                    Log Out
                </NavDropdown>
            </div>
             : 
             <div>
          <Link href="/login">
                <NavDropdown onClick={toggleOpen}>
                    Log In
                </NavDropdown>
                </Link>
                <Link href="/components/register">
                <NavDropdown onClick={toggleOpen}>
                    Sign Up
                </NavDropdown>
                </Link>
          </div>}
            
         
        </div>
    )}
    </div>
    {isOpen ? <BackDrop onClick={toggleOpen}/> : null}
   </>
  )
}

export default UserMenu