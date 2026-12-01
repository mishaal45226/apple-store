import prisma  from "@/libs/prismadb"
import { attachReviewUsers } from "@/libs/reviews"

interface IParams{
    productId?: string
}

export default async function getProductById(params:IParams) {
    try {
        const{productId} = params;
        const product = await prisma.product.findUnique({
            where:{
                id: productId
            }
        })

        if(!product){
            return null;
        }

        const reviews = await prisma.review.findMany({
            where:{ productId: product.id },
            orderBy:{ createdDate:"desc" }
        })

        return { ...product, reviews: await attachReviewUsers(reviews) }
    } catch (error:any) {
        console.error("getProductById error:", error?.message || error)
        return null
    }
}
