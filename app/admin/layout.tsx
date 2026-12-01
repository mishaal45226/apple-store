import { redirect } from "next/navigation";
import { getCurrentUser } from "@/actions/getCurrentUser";
import Nulldata from "../components/NullData";
import AdminNavBar from "../components/admin/AdminNavBar";

export const metadata={
    title: 'SmartTech Admin',
    description: 'Admin Dashboard of SmartTech'
}

const AdminLayout = async ({children}:{children: React.ReactNode}) => {
  const currentUser = await getCurrentUser();

  if(!currentUser){
    redirect('/login?next=/admin');
  }
  if(currentUser.role !== 'ADMIN'){
    redirect('/account');
  }

  return (
    <div>
        <div>
            <AdminNavBar/>
        </div>
        {children}
    </div>
  )
}

export default AdminLayout;
