"use client";

import Heading from "@/app/components/Heading";
import Stars from "@/app/components/Stars";
import moment from "moment";

interface ListRatingProps{
product:any;
}

const ListRating:React.FC<ListRatingProps> = ({product}) => {
  const reviews = product.reviews || []
  const average = reviews.length
    ? reviews.reduce((acc:number, r:any) => acc + r.rating, 0) / reviews.length
    : 0

  return (
    <div className="max-w-[700px]">
        <Heading title="Customer Reviews"/>

        {reviews.length === 0 ? (
          <p className="text-sm text-slate-500 mt-2">No reviews yet. Be the first to review this product after your order is delivered.</p>
        ) : (
          <>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-3xl font-bold text-purple-800">{average.toFixed(1)}</span>
              <div>
                <Stars value={average} size={22} />
                <div className="text-xs text-slate-500">{reviews.length} {reviews.length === 1 ? "review" : "reviews"}</div>
              </div>
            </div>

            <div className="text-sm mt-4">
            {reviews.map((review:any) => {
              const name = review.user?.name || "Customer"
              return (
                <div key={review.id}>
                  <div className="flex gap-2 items-center">
                    {review.user?.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={review.user.image} alt={name} className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-slate-400 text-white flex items-center justify-center font-semibold">
                        {name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="font-semibold">{name}</div>
                    <div className="font-light">
                      {moment(review.createdDate).fromNow()}
                      {review.updatedDate ? <span className="ml-1 text-xs text-slate-500">&middot; Updated {moment(review.updatedDate).fromNow()}</span> : null}
                    </div>
                  </div>
                  <div className="mt-2">
                    <Stars value={review.rating} size={16} />
                    <div className="ml-1 mt-1">{review.comment}</div>
                    <div className="ml-1 text-xs text-green-700 mt-1">Verified purchase</div>
                    <hr className="my-4"/>
                  </div>
                </div>
              )
            })}
            </div>
          </>
        )}
    </div>
  )
}

export default ListRating
