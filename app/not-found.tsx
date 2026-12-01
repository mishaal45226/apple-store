import Link from "next/link"

export default function NotFound() {
  return (
    <div className="shell py-20">
      <div className="mx-auto max-w-xl rounded-panel bg-mist px-6 py-16 text-center">
        <p className="tabular font-display text-7xl font-bold text-volt">404</p>
        <h1 className="mt-3 font-display text-3xl font-bold">This page doesn&apos;t exist</h1>
        <p className="mt-3 text-ink-muted">The link may be old or mistyped. Search for a product, or start from the shop.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-dark">Go to the shop</Link>
          <Link href="/orders" className="btn-outline">Track my orders</Link>
        </div>
      </div>
    </div>
  )
}
