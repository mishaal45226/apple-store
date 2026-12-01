import { redirect } from "next/navigation";
import { getCurrentUser } from "@/actions/getCurrentUser";
import AdminNavBar from "../components/admin/AdminNavBar";
import prisma from "@/libs/prismadb";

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

  // number shown next to "Orders" in the sidebar: orders still on their way
  let attention = 0
  try {
    const open = await prisma.order.findMany({ where: { createDate: { gte: new Date(Date.now() - 90 * 864e5) } }, select: { deliveryStatus: true } })
    attention = open.filter((o) => o.deliveryStatus !== 'delivered').length
  } catch {}

  return (
    <div className="flex min-h-screen flex-col bg-mist lg:flex-row">
      <AdminNavBar userName={currentUser.name} userEmail={currentUser.email} attention={attention}/>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

export default AdminLayout;
