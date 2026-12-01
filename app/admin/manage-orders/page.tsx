import { redirect } from 'next/navigation'
import Container from '@/app/components/Container'
import getOrders from '@/actions/getOrders'
import { getCurrentUser } from '@/actions/getCurrentUser'
import Nulldata from '@/app/components/NullData'
import ManageOrderClient from './ManageOrderClient'

const ManageOrders = async() => {

  const currentUser = await getCurrentUser()

  if(!currentUser || currentUser.role!== 'ADMIN'){
    redirect('/account')
  }

  const orders = await getOrders()

  return (
    <div className='pt-8'>
      <Container>
      <ManageOrderClient orders={orders}/>
      </Container>
    </div>
  )
}

export default ManageOrders;
