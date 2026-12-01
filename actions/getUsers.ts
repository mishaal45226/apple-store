
import prisma from "@/libs/prismadb"

export default async function getUsers() {
    try {
         
        // never send password hashes to the page
        const users = await prisma.user.findMany({ select: { id: true, name: true, email: true, role: true, createdAt: true } })
        return users;
    } catch (error:any) {
        console.error("getUsers error:", error?.message || error)
        return []
    }
}