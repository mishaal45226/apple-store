"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { FaStar } from "react-icons/fa"
import axios from "axios"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import Stars from "@/app/components/Stars"

interface MyReview{
  id: string
  rating: number
  comment: string
}

interface AddRatingProps{
  productId: string
  loggedIn?: boolean
  canReview: boolean
  myReview: MyReview | null
}

const RATING_WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"]

// Five stars you click. Hovering previews the rating, and the word next to it explains it.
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
          className="rounded-lg p-1"
        >
          <FaStar size={32} className={shown >= n ? "text-[#f5b301]" : "text-mist-deep"} />
        </button>
      ))}
      <span className="ml-2 min-w-[80px] text-sm font-bold text-ink-muted">{RATING_WORDS[shown] || "Choose"}</span>
    </div>
  )
}

const AddRating:React.FC<AddRatingProps> = ({productId, loggedIn = true, canReview, myReview}) => {
  const router = useRouter()
  const pathname = usePathname()
  const [editing, setEditing] = useState(false)
  const [rating, setRating] = useState(myReview?.rating ?? 0)
  const [comment, setComment] = useState(myReview?.comment ?? "")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const validate = () => {
    if (!rating) { setError("Choose a star rating"); return false }
    if (!comment.trim()) { setError("Write a few words about the product"); return false }
    setError(null)
    return true
  }

  const submit = async () => {
    if (!validate()) return
    setBusy(true)
    try {
      if (myReview) {
        await axios.put("/api/rating", { reviewId: myReview.id, rating, comment })
        toast.success("Review updated")
        setEditing(false)
      } else {
        await axios.post("/api/rating", { productId, rating, comment })
        toast.success("Review posted. Thank you!")
      }
      router.refresh()
    } catch (err:any) {
      setError(err?.response?.data?.error || "Your review couldn't be saved. Try again.")
    }
    setBusy(false)
  }

  if (!loggedIn) {
    return (
      <div className="rounded-well border border-line p-5 text-[15px]">
        <p className="font-bold">Bought this product?</p>
        <p className="mt-1 text-ink-muted">Log in to review it once your order has been delivered.</p>
        <Link href={`/login?next=${encodeURIComponent(pathname + "#reviews")}`} className="btn-outline btn-sm mt-4">Log in to review</Link>
      </div>
    )
  }

  if (myReview && !editing) {
    return (
      <div className="rounded-well border border-line p-5">
        <p className="text-sm font-bold text-ink-muted">Your review</p>
        <Stars value={myReview.rating} size={18} className="mt-2" />
        <p className="mt-2">{myReview.comment}</p>
        <button type="button" onClick={() => { setRating(myReview.rating); setComment(myReview.comment); setEditing(true) }} className="btn-outline btn-sm mt-4">
          Edit review
        </button>
      </div>
    )
  }

  if (myReview || canReview) {
    return (
      <div className="flex flex-col gap-3 rounded-well border border-line p-5">
        <p className="font-bold">{myReview ? "Edit your review" : "Rate this product"}</p>
        <StarPicker value={rating} onChange={(n) => { setRating(n); setError(null) }} disabled={busy} />
        <label htmlFor="review-text" className="field-label mt-1">Your review</label>
        <textarea
          id="review-text"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={500}
          rows={4}
          disabled={busy}
          placeholder="What did you like? How is the battery, camera, build?"
          className="input py-3"
          aria-invalid={!!error && !comment.trim()}
        />
        <div className="flex items-center justify-between text-xs text-ink-muted">
          <span>{error ? <span className="font-semibold text-bad" role="alert">{error}</span> : "Shown with your name"}</span>
          <span className="tabular">{comment.length}/500</span>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn-primary flex-1" disabled={busy} onClick={submit}>{busy ? "Saving…" : myReview ? "Save review" : "Post review"}</button>
          {myReview && <button type="button" className="btn-ghost" disabled={busy} onClick={() => setEditing(false)}>Cancel</button>}
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-well border border-line p-5 text-[15px]">
      <p className="font-bold">Reviews are from real buyers</p>
      <p className="mt-1 text-ink-muted">
        You can rate this product after an order containing it is delivered. A &ldquo;Rate&rdquo; button then appears here and on your order page.
      </p>
    </div>
  )
}

export default AddRating
