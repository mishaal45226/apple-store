import prisma from '@/libs/prismadb';
import { attachReviewUsers } from '@/libs/reviews';

export interface IProductParams{
 category? : string| null
 searchTerm? :string| null
}

export default async function getProducts(params: IProductParams) {
    try {
        const {category, searchTerm} = params || {};
        const query:any = { brand: { equals: 'Apple', mode: 'insensitive' } } // Apple-only store: never show other brands

        if(category){
            query.category = category
        }

        // search the name OR the description (only when something was typed)
        if(searchTerm){
            query.OR = [
                { name: { contains: searchTerm, mode: 'insensitive' } },
                { description: { contains: searchTerm, mode: 'insensitive' } },
            ]
        }

        const products = await prisma.product.findMany({ where: query })

        const reviews = products.length
            ? await prisma.review.findMany({
                where: { productId: { in: products.map((p) => p.id) } },
                orderBy: { createdDate: 'desc' }
              })
            : []
        const withUsers = await attachReviewUsers(reviews)

        return products.map((product) => ({
            ...product,
            reviews: withUsers.filter((r) => r.productId === product.id),
        }))
    } catch (error:any) {
        // never crash the whole site because of a database problem
        console.error("getProducts error:", error?.message || error)
        return []
    }
}
