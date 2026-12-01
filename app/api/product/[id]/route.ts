import prisma from "@/libs/prismadb";
import { getCurrentUser } from "@/actions/getCurrentUser";
import { NextResponse } from "next/server";

export async function DELETE(request: Request, {params}:{params : {id:string}}) {

    const currentUser = await getCurrentUser();

    if(!currentUser) return NextResponse.json({ error: "Please log in" }, { status: 401 })

    if(currentUser.role !== 'ADMIN'){
        return NextResponse.json({ error: "Only an admin can delete products" }, { status: 403 })
    }

    try {
        // reviews point at the product, so remove them first or the delete is blocked
        await prisma.review.deleteMany({ where: { productId: params.id } })

        const product = await prisma.product.delete({
            where:{id: params.id}
        })

        return NextResponse.json(product);
    } catch (error:any) {
        console.error("Delete product error:", error?.message || error)
        return NextResponse.json({ error: error?.message || "Could not delete product" }, { status: 500 })
    }
}
