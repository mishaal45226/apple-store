"use client"

import { usePathname } from "next/navigation"

// The admin panel has its own sidebar layout, so the shop header and footer are hidden there.
const StoreChrome = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname()
  if (pathname?.startsWith("/admin")) return null
  return <>{children}</>
}

export default StoreChrome
