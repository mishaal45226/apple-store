"use client"
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { MdLogout, MdOutlineAddBox, MdOutlineDashboard, MdOutlineInventory2, MdOutlineReceiptLong, MdOutlineStorefront } from 'react-icons/md'
import Logo from '../Logo'

interface Props {
  userName?: string | null
  userEmail?: string | null
  attention?: number   // orders that still need the admin (unpaid or not delivered)
}

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: MdOutlineDashboard },
  { href: '/admin/manage-orders', label: 'Orders', icon: MdOutlineReceiptLong, badge: true },
  { href: '/admin/manage-products', label: 'Products', icon: MdOutlineInventory2 },
  { href: '/admin/add-products', label: 'Add product', icon: MdOutlineAddBox },
]

// Admin navigation: a fixed sidebar on desktop, a scrollable bar on small screens.
// The current page is highlighted (HCI: where am I?).
const AdminNavBar = ({ userName, userEmail, attention = 0 }: Props) => {
  const pathname = usePathname()

  const items = NAV.map(({ href, label, icon: Icon, badge }) => {
    const active = pathname === href
    return (
      <Link key={href} href={href} aria-current={active ? 'page' : undefined}
        className={`flex items-center gap-3 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-[15px] font-semibold transition
          ${active ? 'bg-white text-ink' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}>
        <Icon size={21} aria-hidden="true"/>
        <span className="flex-1">{label}</span>
        {badge && attention > 0 && (
          <span className={`tabular rounded-full px-2 py-0.5 text-xs font-bold ${active ? 'bg-volt text-white' : 'bg-volt-400 text-white'}`}>{attention}</span>
        )}
      </Link>
    )
  })

  return (
    <>
      {/* desktop sidebar */}
      <aside className="hidden w-[264px] shrink-0 bg-ink text-white lg:block">
        <div className="sticky top-0 flex h-screen flex-col p-5">
        <div className="px-1"><Logo light/></div>
        <p className="mt-2 px-1 text-xs font-semibold text-white/45">Admin dashboard</p>
        <nav aria-label="Admin" className="mt-8 flex flex-col gap-1">{items}</nav>
        <div className="mt-auto flex flex-col gap-1 border-t border-white/10 pt-4">
          <Link href="/" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-semibold text-white/70 hover:bg-white/10 hover:text-white">
            <MdOutlineStorefront size={21}/> View store
          </Link>
          <div className="mt-2 flex items-center gap-3 rounded-xl bg-white/5 p-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-volt font-bold">{(userName || 'A').charAt(0).toUpperCase()}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{userName || 'Admin'}</p>
              <p className="truncate text-xs text-white/50">{userEmail}</p>
            </div>
            <button type="button" onClick={() => signOut({ callbackUrl: '/' })} aria-label="Log out" title="Log out"
              className="grid h-9 w-9 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white">
              <MdLogout size={18}/>
            </button>
          </div>
        </div>
        </div>
      </aside>

      {/* mobile / tablet top bar */}
      <div className="sticky top-0 z-30 bg-ink px-4 pb-3 pt-4 text-white lg:hidden">
        <div className="flex items-center justify-between">
          <Logo light/>
          <Link href="/" className="btn-sm btn bg-white/10 text-white hover:bg-white/20"><MdOutlineStorefront/> Store</Link>
        </div>
        <nav aria-label="Admin" className="-mx-1 mt-3 flex gap-1 overflow-x-auto px-1">{items}</nav>
      </div>
    </>
  )
}

export default AdminNavBar;
