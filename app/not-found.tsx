import Link from "next/link"

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <p className="text-6xl font-bold text-purple-700">404</p>
      <h1 className="text-2xl font-bold text-slate-800 mt-2">Page not found</h1>
      <p className="text-slate-600 mt-2 mb-6">The page you are looking for does not exist.</p>
      <Link href="/" className="px-5 py-2 rounded-md bg-purple-700 text-white font-semibold hover:opacity-90">Back to Home</Link>
    </div>
  )
}
