import Container from "@/app/components/Container";
import ProductDetails from "./ProductDetails";
import ListRating from "./ListRating";
import getProductById from "@/actions/getProductById";
import Nulldata from "@/app/components/NullData";
import AddRating from "./AddRating";
import prisma from "@/libs/prismadb";
import { getCurrentUser } from "@/actions/getCurrentUser";
import { redirect } from "next/navigation";

interface IPrams{
    productId?:string
}

const Product = async({params} :{params: IPrams}) => {

  const  user = await getCurrentUser();
  if(!user){
    redirect(`/login?next=/product/${params.productId}`);
  }
  const product = await getProductById(params)

  if(!product) return <Nulldata title="Product With Given ID does not Exist"/>

  // one review per customer per product; they can edit it later
  let hasDeliveredOrder = false
  try {
    const delivered = await prisma.order.findFirst({
      where:{ userId: user.id, deliveryStatus: 'delivered', products:{ some:{ id: product.id } } },
      select:{ id: true }
    })
    hasDeliveredOrder = !!delivered
  } catch (e:any) {
    console.error("review eligibility check failed:", e?.message || e)
  }

  const mine:any = product.reviews.find((r:any) => r.userId === user.id) || null
  const canReview = hasDeliveredOrder && !mine

  return (
    <div className="p-8">
        <Container>
           <ProductDetails product = {product} currentUser={user}/>
           <div id="reviews" className="flex flex-col mt-20 gap-8 scroll-mt-40">
            <AddRating
              productId={product.id}
              canReview={canReview}
              myReview={mine ? { id: mine.id, rating: mine.rating, comment: mine.comment } : null}
            />
            <ListRating product={product}/>
           </div>
        </Container>
    </div>
  )
}

export default Product
