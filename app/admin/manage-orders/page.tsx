import { redirect } from 'next/navigation'
import getOrders from '@/actions/getOrders'
import { getCurrentUser } from '@/actions/getCurrentUser'
import ManageOrderClient from './ManageOrderClient'
import { readAutomationConfig } from '@/utils/orderStatus'

export const dynamic = "force-dynamic";

const ManageOrders = async() => {
  const currentUser = await getCurrentUser()
  if(!currentUser || currentUser.role!== 'ADMIN'){
    redirect('/account')
  }
  const orders = await getOrders()

  return (
    <div className='p-4 sm:p-6 lg:p-10'>
      <ManageOrderClient orders={orders as any} config={readAutomationConfig()}/>
    </div>
  )
}

export default ManageOrders;
