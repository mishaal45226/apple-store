// Skeleton while a page loads, shaped like the content that is coming (HCI: visibility of system status)
export default function Loading() {
  return (
    <div className="shell py-8" role="status" aria-label="Loading">
      <div className="h-[420px] animate-pulse rounded-panel bg-mist"/>
      <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i}>
            <div className="aspect-square animate-pulse rounded-well bg-mist"/>
            <div className="mt-3 h-4 w-3/4 animate-pulse rounded bg-mist"/>
            <div className="mt-2 h-4 w-1/3 animate-pulse rounded bg-mist"/>
          </div>
        ))}
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  )
}
