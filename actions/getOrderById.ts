import { advanceOrderStatuses } from "@/libs/orderAutomation";
import prisma  from "@/libs/prismadb"

interface IParams{
    orderId?:string
}

export default async function getOrderById(params:IParams) {
    try {
        // move any due orders forward first, so the page shows the current status
        await advanceOrderStatuses()
        const {orderId} = params
        const order = await prisma.order.findUnique({
            where:{
                id: orderId
            }
        })
        if(!order) return null;

        return order

    } catch (error:any) {
        console.error("getOrderById error:", error?.message || error)
        return null
    }
}
