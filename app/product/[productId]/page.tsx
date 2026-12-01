import Link from "next/link";
import Container from "@/app/components/Container";
import ProductDetails from "./ProductDetails";
import ListRating from "./ListRating";
import getProductById from "@/actions/getProductById";
import getProducts from "@/actions/getProducts";
import Nulldata from "@/app/components/NullData";
import AddRating from "./AddRating";
import prisma from "@/libs/prismadb";
import { getCurrentUser } from "@/actions/getCurrentUser";
import ProductCard from "@/app/components/products/ProductCard";
import { categoryName } from "@/utils/Categories";
import { MdChevronRight } from "react-icons/md";

interface IPrams{
    productId?:string
}

// Anyone can look at a product; logging in is only needed to check out or to review.
const Product = async({params} :{params: IPrams}) => {
  const user = await getCurrentUser();
  const product = await getProductById(params)

  if(!product) return <Nulldata title="We couldn't find that product" text="It may have been removed. Have a look at the rest of the shop instead." />

  // one review per customer per product, only after an order containing it was delivered
  let hasDeliveredOrder = false
  if (user) {
    try {
      const delivered = await prisma.order.findFirst({
        where:{ userId: user.id, deliveryStatus: 'delivered', products:{ some:{ id: product.id } } },
        select:{ id: true }
      })
      hasDeliveredOrder = !!delivered
    } catch (e:any) {
      console.error("review eligibility check failed:", e?.message || e)
    }
  }

  const mine:any = user ? product.reviews.find((r:any) => r.userId === user.id) || null : null
  const canReview = hasDeliveredOrder && !mine

  const related = (await getProducts({ category: product.category }))
    .filter((p: any) => p.id !== product.id)
    .slice(0, 4)

  return (
    <div className="pb-16 pt-6">
      <Container>
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1 text-sm text-ink-muted">
          <Link href="/" className="hover:text-ink hover:underline">Home</Link>
          <MdChevronRight aria-hidden="true"/>
          <Link href={`/?category=${encodeURIComponent(product.category)}`} className="hover:text-ink hover:underline">{categoryName(product.category)}</Link>
          <MdChevronRight aria-hidden="true"/>
          <span aria-current="page" className="font-semibold text-ink">{product.name}</span>
        </nav>

        <ProductDetails product={product} currentUser={user}/>

        <section id="reviews" aria-labelledby="reviews-heading" className="mt-20 grid scroll-mt-40 grid-cols-1 gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 id="reviews-heading" className="text-display font-bold">Customer reviews</h2>
            <div className="mt-6">
              <AddRating
                productId={product.id}
                loggedIn={!!user}
                canReview={canReview}
                myReview={mine ? { id: mine.id, rating: mine.rating, comment: mine.comment } : null}
              />
            </div>
          </div>
          <ListRating product={product}/>
        </section>

        {related.length > 0 && (
          <section aria-labelledby="related-heading" className="mt-20">
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 id="related-heading" className="text-display font-bold">More {categoryName(product.category)}</h2>
              <Link href={`/?category=${encodeURIComponent(product.category)}`} className="link text-sm">See all</Link>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
              {related.map((p: any) => <ProductCard key={p.id} data={p} currentUser={user}/>)}
            </div>
          </section>
        )}
      </Container>
    </div>
  )
}

export default Product
