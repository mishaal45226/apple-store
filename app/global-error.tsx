"use client"

export default function GlobalError({ reset }: { error: Error & { digest?: string }, reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "sans-serif", textAlign: "center", paddingTop: "20vh" }}>
        <h1>Something went wrong</h1>
        <p>Please try again in a moment.</p>
        <button onClick={() => reset()} style={{ padding: "8px 20px", marginTop: 12 }}>Try again</button>
      </body>
    </html>
  )
}
