"use client";

import moment from "moment";
import { MdVerified } from "react-icons/md";
import Stars from "@/app/components/Stars";
import { averageRating } from "@/utils/catalog";

interface ListRatingProps{
  product:any;
}

// Rating summary with a 5..1 star breakdown, then each review.
const ListRating:React.FC<ListRatingProps> = ({product}) => {
  const reviews = product.reviews || []
  const average = averageRating(reviews)

  if (reviews.length === 0) {
    return (
      <div className="rounded-well bg-mist p-8">
        <p className="font-display text-xl font-bold">No reviews yet</p>
        <p className="mt-2 text-ink-muted">Reviews come from customers whose order has been delivered.</p>
      </div>
    )
  }

  const counts = [5, 4, 3, 2, 1].map((n) => ({ n, c: reviews.filter((r: any) => r.rating === n).length }))

  return (
    <div>
      <div className="flex flex-col gap-6 rounded-well bg-mist p-6 sm:flex-row sm:items-center">
        <div className="shrink-0 text-center sm:w-40">
          <div className="tabular font-display text-6xl font-bold leading-none">{average.toFixed(1)}</div>
          <Stars value={average} size={18} className="mt-2"/>
          <div className="mt-1 text-sm text-ink-muted">{reviews.length} {reviews.length === 1 ? "review" : "reviews"}</div>
        </div>
        <ul className="flex-1 space-y-1.5" aria-label="Rating breakdown">
          {counts.map(({ n, c }) => (
            <li key={n} className="flex items-center gap-3 text-sm">
              <span className="w-12 font-semibold">{n} star</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-white">
                <span className="block h-full rounded-full bg-[#f5b301]" style={{ width: `${(c / reviews.length) * 100}%` }}/>
              </span>
              <span className="tabular w-6 text-right text-ink-muted">{c}</span>
            </li>
          ))}
        </ul>
      </div>

      <ul className="mt-6 divide-y divide-line">
        {reviews.map((review:any) => {
          const name = review.user?.name || "Customer"
          return (
            <li key={review.id} className="py-6">
              <div className="flex items-center gap-3">
                {review.user?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={review.user.image} alt="" className="h-10 w-10 rounded-full object-cover" />
                ) : (
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-volt-100 font-bold text-volt-700">{name.charAt(0).toUpperCase()}</div>
                )}
                <div>
                  <div className="font-bold">{name}</div>
                  <div suppressHydrationWarning className="text-xs text-ink-muted">
                    {moment(review.createdDate).fromNow()}
                    {review.updatedDate ? `, edited ${moment(review.updatedDate).fromNow()}` : ""}
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <Stars value={review.rating} size={15} />
                <span className="flex items-center gap-1 text-xs font-semibold text-ok"><MdVerified size={14}/> Verified purchase</span>
              </div>
              <p className="mt-2 max-w-[65ch] leading-relaxed">{review.comment}</p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default ListRating
