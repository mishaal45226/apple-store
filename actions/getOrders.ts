import { advanceOrderStatuses } from "@/libs/orderAutomation";
import prisma from '@/libs/prismadb';

// All orders for the admin, newest first. If a customer's account was deleted,
// their orders are still listed (shown as "(deleted account)") instead of crashing the page.
export default async function getOrders() {
    try {
        // move any due orders forward first, so the page shows the current status
        await advanceOrderStatuses()
        const orders = await prisma.order.findMany({
            orderBy:{
                createDate:'desc'
            }
        })

        const userIds = Array.from(new Set(orders.map((o) => o.userId)))
        const users = userIds.length
            ? await prisma.user.findMany({
                where:{ id:{ in: userIds } },
                select:{ id:true, name:true, email:true }
              })
            : []
        const byId = new Map(users.map((u) => [u.id, u]))

        return orders.map((order) => ({
            ...order,
            user: byId.get(order.userId) ?? { id: order.userId, name: null as string | null, email: "(deleted account)" as string | null },
        }))
    } catch (error:any) {
        console.error("getOrders error:", error?.message || error)
        return []
    }
}
