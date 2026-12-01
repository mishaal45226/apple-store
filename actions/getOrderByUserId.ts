import { advanceOrderStatuses } from "@/libs/orderAutomation";
import prisma from '@/libs/prismadb';

// Returns ONLY the orders that belong to the given user.
export default async function getOrdersByUserId(userId:string) {
    try {
        // move any due orders forward first, so the page shows the current status
        await advanceOrderStatuses()
        const orders = await prisma.order.findMany({
            orderBy:{
                createDate:'desc'
            },
            where:{
                userId:userId
            }
        })
        return orders
    } catch (error:any) {
        console.error("getOrdersByUserId error:", error?.message || error)
        return []
    }
}
