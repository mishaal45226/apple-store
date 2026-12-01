import { redirect } from 'next/navigation'
import React from 'react'
import ManageProductsClient from '../manage-products/ManageProductsClient'
import Container from '@/app/components/Container'
import getProducts from '@/actions/getProducts'
import { getCurrentUser } from '@/actions/getCurrentUser'
import Nulldata from '@/app/components/NullData'

const ManageProducts = async() => {

  const products = await getProducts({category:null})
  const currentUser = await getCurrentUser()

  if(!currentUser || currentUser.role!== 'ADMIN'){
    redirect('/account')
  }
  return (
    <div className='pt-8'>
      <Container>
      <ManageProductsClient products={products}/>
      </Container>
    </div>
  )
}

export default ManageProducts;