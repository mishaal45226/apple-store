"use client"
import { useEffect } from "react"
import Link from "next/link"

export default function Error({ error, reset }: { error: Error & { digest?: string }, reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-3xl font-bold text-purple-800 mb-2">Something went wrong</h1>
      <p className="text-slate-600 mb-6 max-w-md">We had a problem loading this page. Please try again, or go back to the home page.</p>
      <div className="flex gap-3">
        <button onClick={() => reset()} className="px-5 py-2 rounded-md bg-purple-700 text-white font-semibold hover:opacity-90">Try again</button>
        <Link href="/" className="px-5 py-2 rounded-md border border-purple-700 text-purple-700 font-semibold hover:bg-purple-50">Go to Home</Link>
      </div>
    </div>
  )
}
