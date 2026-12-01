import { redirect } from "next/navigation";
import Container from "@/app/components/Container";
import getOrderById from "@/actions/getOrderById";
import { getCurrentUser } from "@/actions/getCurrentUser";
import Nulldata from "@/app/components/NullData";
import OrderDetails from "./OrderDetails";

interface IPrams{
    orderId?:string
}

const Order = async({params} :{params: IPrams}) => {

  const currentUser = await getCurrentUser();
  if(!currentUser){
    redirect(`/login?next=/order/${params.orderId}`);
  }

  const order = await getOrderById(params);

  // Customers can only open their own orders. Admins can open any order.
  const isOwner = !!order && order.userId === currentUser.id
  const isAdmin = currentUser.role === 'ADMIN'
  if(!order || (!isOwner && !isAdmin)) return <Nulldata title="Order not found"/>

  return (
    <div className="p-8">
        <Container>
           <OrderDetails
             order={order}
             backHref={isOwner ? "/orders" : "/admin/manage-orders"}
             backLabel={isOwner ? "Back to my orders" : "Back to manage orders"}
           />
        </Container>
    </div>
  )
}

export default Order;
