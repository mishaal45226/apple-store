import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/actions/getCurrentUser'
import Container from '../components/Container'
import CheckoutClient from './CheckoutClient'

const Checkout = async () => {
  const currentUser = await getCurrentUser()
  if(!currentUser){
    redirect('/login?next=/checkout')
  }

  return (
    <div className='p-4 md:p-8'>
     <Container>
        <CheckoutClient currentUser={currentUser}/>
     </Container>
    </div>
  )
}

export default Checkout;
