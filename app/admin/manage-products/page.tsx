import { redirect } from 'next/navigation'
import ManageProductsClient from './ManageProductsClient'
import getProducts from '@/actions/getProducts'
import { getCurrentUser } from '@/actions/getCurrentUser'

export const dynamic = "force-dynamic";

const ManageProducts = async() => {
  const currentUser = await getCurrentUser()
  if(!currentUser || currentUser.role!== 'ADMIN'){
    redirect('/account')
  }
  const products = await getProducts({category:null})

  return (
    <div className='p-4 sm:p-6 lg:p-10'>
      <ManageProductsClient products={products}/>
    </div>
  )
}

export default ManageProducts;
