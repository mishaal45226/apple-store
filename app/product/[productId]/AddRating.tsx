"use client"

import { useState } from "react"
import Stars from "@/app/components/Stars"
import { FaStar } from "react-icons/fa"
import axios from "axios"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import Heading from "@/app/components/Heading"
import Button from "@/app/components/Button"

interface MyReview{
  id: string
  rating: number
  comment: string
}

interface AddRatingProps{
  productId: string
  canReview: boolean
  myReview: MyReview | null
}

const RATING_WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"]

// Five stars you simply click. Hovering previews the rating.
const StarPicker = ({ value, onChange, disabled }: { value: number; onChange: (n: number) => void; disabled?: boolean }) => {
  const [hover, setHover] = useState(0)
  const shown = hover || value

  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label="Your rating" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} ${n === 1 ? "star" : "stars"}`}
          disabled={disabled}
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
          onFocus={() => setHover(n)}
          onBlur={() => setHover(0)}
          className="p-1 rounded cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple-300"
        >
          <FaStar size={34} className={shown >= n ? "text-yellow-400" : "text-slate-300"} />
        </button>
      ))}
      <span className="ml-2 text-sm font-medium text-slate-600 min-w-[80px]">{RATING_WORDS[shown] || "Tap a star"}</span>
    </div>
  )
}

const textareaClass =
  "w-full border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-300"

const AddRating:React.FC<AddRatingProps> = ({productId, canReview, myReview}) => {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [rating, setRating] = useState(myReview?.rating ?? 0)
  const [comment, setComment] = useState(myReview?.comment ?? "")
  const [busy, setBusy] = useState(false)

  const validate = () => {
    if(!rating || rating < 1){
      toast.error("Please choose a star rating")
      return false
    }
    if(!comment.trim()){
      toast.error("Please write a short comment")
      return false
    }
    return true
  }

  const create = async () => {
    if(!validate()) return
    setBusy(true)
    try {
      await axios.post("/api/rating", { productId, rating, comment })
      toast.success("Thank you! Your review was added")
      router.refresh()
    } catch (err:any) {
      toast.error(err?.response?.data?.error || "Could not save your review")
    }
    setBusy(false)
  }

  const saveEdit = async () => {
    if(!myReview || !validate()) return
    setBusy(true)
    try {
      await axios.put("/api/rating", { reviewId: myReview.id, rating, comment })
      toast.success("Your review was updated")
      setEditing(false)
      router.refresh()
    } catch (err:any) {
      toast.error(err?.response?.data?.error || "Could not update your review")
    }
    setBusy(false)
  }

  const startEdit = () => {
    if(!myReview) return
    setRating(myReview.rating)
    setComment(myReview.comment)
    setEditing(true)
  }

  // ----- the customer already has a review -----
  if(myReview){
    if(!editing){
      return (
        <div className="max-w-[600px] bg-white border border-slate-200 rounded-xl p-4">
          <h3 className="font-semibold mb-1">Your review</h3>
          <Stars value={myReview.rating} size={22} />
          <p className="text-sm mt-1">{myReview.comment}</p>
          <button
            type="button"
            onClick={startEdit}
            className="mt-3 px-4 py-1.5 rounded-md border border-purple-700 text-purple-700 text-sm font-semibold hover:bg-purple-50 transition"
          >
            Edit my review
          </button>
        </div>
      )
    }

    return (
      <div className="flex flex-col gap-3 max-w-[600px]">
        <Heading title="Edit your review" />
        <StarPicker value={rating} onChange={setRating} disabled={busy} />
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={500}
          rows={4}
          disabled={busy}
          className={textareaClass}
        />
        <div className="text-xs text-slate-500 text-right">{comment.length}/500</div>
        <Button label={busy ? "Saving..." : "Save changes"} disabled={busy} onClick={saveEdit} />
        <button type="button" disabled={busy} onClick={() => setEditing(false)} className="text-sm text-purple-800 underline">
          Cancel
        </button>
      </div>
    )
  }

  // ----- no review yet, order delivered: write one -----
  if(canReview){
    return (
      <div className="flex flex-col gap-3 max-w-[600px]">
        <Heading title="Rate this Product" />
        <StarPicker value={rating} onChange={setRating} disabled={busy} />
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={500}
          rows={4}
          disabled={busy}
          placeholder="Tell other customers what you think about this product"
          className={textareaClass}
        />
        <div className="text-xs text-slate-500 text-right">{comment.length}/500</div>
        <Button label={busy ? "Saving..." : "Submit review"} disabled={busy} onClick={create} />
      </div>
    )
  }

  // ----- not allowed yet: explain -----
  return (
    <div className="max-w-[600px] bg-purple-50 border border-purple-200 rounded-xl p-4 text-sm text-slate-700">
      <h3 className="font-semibold mb-1">Want to review this product?</h3>
      You can rate a product after your order containing it has been <b>delivered</b>.
      When that happens, a rating box appears here, and a &quot;Rate&quot; link shows up in your order details.
    </div>
  )
}

export default AddRating
