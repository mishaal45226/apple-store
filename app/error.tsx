"use client"
import { useEffect } from "react"
import Link from "next/link"

export default function Error({ error, reset }: { error: Error & { digest?: string }, reset: () => void }) {
  useEffect(() => { console.error(error) }, [error])

  return (
    <div className="shell py-20">
      <div className="mx-auto max-w-xl rounded-panel bg-mist px-6 py-16 text-center">
        <h1 className="font-display text-3xl font-bold">This page didn&apos;t load</h1>
        <p className="mt-3 text-ink-muted">The connection to the store dropped. Your cart is safe. Try again, or go back to the shop.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button onClick={() => reset()} className="btn-dark">Try again</button>
          <Link href="/" className="btn-outline">Go to the shop</Link>
        </div>
      </div>
    </div>
  )
}
