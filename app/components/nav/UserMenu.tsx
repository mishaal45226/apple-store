"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { signOut } from "next-auth/react";
import { MdExpandMore, MdLogout, MdOutlineDashboard, MdOutlineLocalShipping, MdOutlinePersonOutline } from "react-icons/md";
import { SafeUser } from "@/types";

interface UserMenuProps{
    currentUser: SafeUser | null
}

const initials = (name?: string | null) =>
  (name || "?").split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("")

// Account menu. Closes with Escape or a click outside; works with the keyboard.
const UserMenu:React.FC<UserMenuProps> = ({currentUser}) => {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false) }
    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onKey)
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey) }
  }, [open])

  if (!currentUser) {
    return (
      <div className="flex items-center gap-1">
        <Link href="/login" className="btn-ghost btn-sm">Log in</Link>
        <Link href="/register" className="btn-outline btn-sm hidden sm:inline-flex">Sign up</Link>
      </div>
    )
  }

  const first = currentUser.name?.split(" ")[0] || "Account"
  const item = "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink hover:bg-mist"

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex h-11 items-center gap-2 rounded-full pl-1 pr-2.5 hover:bg-mist"
      >
        {currentUser.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={currentUser.image} alt="" className="h-9 w-9 rounded-full object-cover"/>
        ) : (
          <span className="grid h-9 w-9 place-items-center rounded-full bg-volt-100 text-sm font-bold text-volt-700">{initials(currentUser.name)}</span>
        )}
        <span className="hidden text-sm font-semibold text-ink md:inline">{first}</span>
        <MdExpandMore size={20} className={`text-ink-muted transition ${open ? "rotate-180" : ""}`} aria-hidden="true"/>
      </button>

      {open && (
        <div role="menu" className="absolute right-0 top-[52px] w-64 animate-pop-in rounded-2xl border border-line bg-white p-2 shadow-pop">
          <div className="px-3 pb-2 pt-1.5">
            <div className="truncate text-sm font-bold">{currentUser.name || "Your account"}</div>
            <div className="truncate text-xs text-ink-muted">{currentUser.email}</div>
          </div>
          <div className="my-1 h-px bg-line"/>
          <Link role="menuitem" href="/account" onClick={() => setOpen(false)} className={item}><MdOutlinePersonOutline size={20}/> My account</Link>
          <Link role="menuitem" href="/orders" onClick={() => setOpen(false)} className={item}><MdOutlineLocalShipping size={20}/> My orders</Link>
          {currentUser.role === 'ADMIN' && (
            <Link role="menuitem" href="/admin" onClick={() => setOpen(false)} className={item}><MdOutlineDashboard size={20}/> Admin dashboard</Link>
          )}
          <div className="my-1 h-px bg-line"/>
          <button role="menuitem" type="button" onClick={() => { setOpen(false); signOut({ callbackUrl: "/" }) }} className={`${item} w-full text-left text-bad`}>
            <MdLogout size={20}/> Log out
          </button>
        </div>
      )}
    </div>
  )
}

export default UserMenu
