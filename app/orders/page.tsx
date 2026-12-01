import { redirect } from 'next/navigation'
import Container from '@/app/components/Container'
import { getCurrentUser } from '@/actions/getCurrentUser'
import AllOrderShow from './AllOrderShow'
import getOrdersByUserId from '@/actions/getOrderByUserId'

const Orders = async() => {

  const currentUser = await getCurrentUser()

  if(!currentUser){
    redirect('/login?next=/orders')
  }

  // only this user's own orders
  const orders = await getOrdersByUserId(currentUser.id)

  return (
    <div className='pt-8'>
      <Container>
        <AllOrderShow orders={orders}/>
      </Container>
    </div>
  )
}

export default Orders;
