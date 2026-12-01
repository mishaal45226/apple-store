import { redirect } from 'next/navigation'
import Container from '@/app/components/Container'
import { getCurrentUser } from '@/actions/getCurrentUser'
import AllOrderShow from './AllOrderShow'
import getOrdersByUserId from '@/actions/getOrderByUserId'
import { readAutomationConfig } from '@/utils/orderStatus'

export const dynamic = "force-dynamic";

const Orders = async() => {
  const currentUser = await getCurrentUser()
  if(!currentUser){
    redirect('/login?next=/orders')
  }

  // only this user's own orders
  const orders = await getOrdersByUserId(currentUser.id)

  return (
    <div className='pb-16 pt-8'>
      <Container>
        <AllOrderShow orders={orders} config={readAutomationConfig()}/>
      </Container>
    </div>
  )
}

export default Orders;
