import Logo from '../Logo'
import CartCount from './CartCountNav'
import UserMenu from './UserMenu'
import { getCurrentUser } from '@/actions/getCurrentUser';
import SearchBar from './SearchBar'
import CategoriesNav from './CategoriesNav'
import AnnouncementBar from './AnnouncementBar'
import Link from 'next/link'
import { MdOutlineLocalShipping } from 'react-icons/md'
import { Suspense } from 'react'

const NavBar = async() => {
  const currentUser = await getCurrentUser()

  return (
    <header className="sticky top-0 z-40 w-full">
      <AnnouncementBar/>
      <div className="border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
        <div className="shell">
          <div className="flex h-[72px] items-center gap-4 lg:gap-8">
            <Logo/>
            <div className="hidden flex-1 md:block">
              <Suspense><SearchBar/></Suspense>
            </div>
            <nav aria-label="Account" className="ml-auto flex items-center gap-1 sm:gap-2 md:ml-0">
              {currentUser && (
                <Link href="/orders" className="hidden items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-ink hover:bg-mist lg:flex">
                  <MdOutlineLocalShipping size={20} aria-hidden="true"/> Track orders
                </Link>
              )}
              <UserMenu currentUser={currentUser}/>
              <CartCount/>
            </nav>
          </div>
          <div className="pb-3 md:hidden">
            <Suspense><SearchBar/></Suspense>
          </div>
        </div>
        <Suspense><CategoriesNav/></Suspense>
      </div>
    </header>
  )
}

export default NavBar
