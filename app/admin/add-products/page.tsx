import { redirect } from 'next/navigation'
import AddProductForm from './AddProductForm'
import { getCurrentUser } from '@/actions/getCurrentUser'

const AddProducts = async() => {
  const currentUser = await getCurrentUser();
  if(!currentUser || currentUser.role!== 'ADMIN'){
    redirect('/account')
  }
  return (
    <div className='p-4 sm:p-6 lg:p-10'>
      <AddProductForm/>
    </div>
  )
}

export default AddProducts
