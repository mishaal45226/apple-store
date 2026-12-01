import React from 'react'
import Container from '../Container'
import Logo from '../Logo'
import CartCount from './CartCountNav'
import UserMenu from './UserMenu'
import { getCurrentUser } from '@/actions/getCurrentUser';
import SearchBar from './SearchBar'
import CategoriesNav from './CategoriesNav'

const NavBar = async() => {
  const currentUser = await getCurrentUser()

  return (
    <div
    className="sticky
    top-0
    w-full
    bg-violet-100
    z-30
    shadow-sm
    ">
    <div className="py-4 border-b-[3px]">
      <Container>
        <div className="flex items-center justify-between gap-3 md:gap-0">
         <Logo/>
         <div className='hidden md:block'>
          <SearchBar/>
         </div>
         <div className='flex items-center gap-8 md:gap-12'>
            {/* the cart is only for logged-in customers */}
            {currentUser && <CartCount/>}
            <UserMenu currentUser={currentUser}/>
         </div>
        </div>
      </Container>
    </div>
    <CategoriesNav/>
    </div>
  )
}

export default NavBar
