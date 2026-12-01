import { redirect } from "next/navigation";
import Container from "@/app/components/Container";
import getOrderById from "@/actions/getOrderById";
import { getCurrentUser } from "@/actions/getCurrentUser";
import Nulldata from "@/app/components/NullData";
import OrderDetails from "./OrderDetails";
import { readAutomationConfig } from "@/utils/orderStatus";

export const dynamic = "force-dynamic";

interface IPrams{
  orderId?:string
}

const Order = async({params, searchParams} :{params: IPrams, searchParams?: { placed?: string; email?: string }}) => {
  const currentUser = await getCurrentUser();
  if(!currentUser){
    redirect(`/login?next=/order/${params.orderId}`);
  }

  const order = await getOrderById(params);

  // Customers can only open their own orders. Admins can open any order.
  const isOwner = !!order && order.userId === currentUser.id
  const isAdmin = currentUser.role === 'ADMIN'
  if(!order || (!isOwner && !isAdmin)) {
    return <Nulldata title="Order not found" text="This order doesn't exist or belongs to another account." actionHref="/orders" actionLabel="See my orders"/>
  }

  return (
    <div className="pb-16 pt-8">
      <Container>
        <OrderDetails
          order={order}
          isOwner={isOwner}
          config={readAutomationConfig()}
          justPlaced={isOwner && searchParams?.placed === "1"}
          emailTo={isOwner ? searchParams?.email || null : null}
          backHref={isOwner ? "/orders" : "/admin/manage-orders"}
          backLabel={isOwner ? "All my orders" : "Back to manage orders"}
        />
      </Container>
    </div>
  )
}

export default Order;
