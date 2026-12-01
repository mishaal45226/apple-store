import Image from "next/image"
import Link from "next/link"

interface HomeBannerProps{
  userName?: string | null
  loggedIn?: boolean
  isAdmin?: boolean
}

const HomeBanner:React.FC<HomeBannerProps> = ({userName, loggedIn, isAdmin}) => {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 to-purple-900 mb-10 shadow-lg">
        <div className="px-6 md:px-12 py-10 md:py-14 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-center md:text-left max-w-xl">
              {loggedIn ? (
                <>
                  <p className="text-violet-200 font-medium mb-2">Welcome back</p>
                  <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">{userName ? `Hello, ${userName}!` : "Welcome back!"}</h1>
                  <p className="text-lg text-violet-100 mb-6">Pick up where you left off. Great deals are waiting for you.</p>
                </>
              ) : (
                <>
                  <p className="text-violet-200 font-medium mb-2">Welcome to SmartTech</p>
                  <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">The Latest Phones, Laptops &amp; Watches</h1>
                  <p className="text-lg text-violet-100 mb-6">iPhone 18 Pro, Galaxy S26 Ultra and more, at the best prices in Pakistan.</p>
                </>
              )}
              <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                <a href="#products" className="px-6 py-3 rounded-md bg-yellow-400 text-slate-900 font-semibold hover:bg-yellow-300 transition">Shop now</a>
                {loggedIn ? (
                  <>
                    <Link href="/account" className="px-6 py-3 rounded-md border-2 border-white text-white font-semibold hover:bg-white/10 transition">My Account</Link>
                    {isAdmin && (
                      <Link href="/admin" className="px-6 py-3 rounded-md border-2 border-white text-white font-semibold hover:bg-white/10 transition">Admin Dashboard</Link>
                    )}
                  </>
                ) : (
                  <>
                    <Link href="/login" className="px-6 py-3 rounded-md border-2 border-white text-white font-semibold hover:bg-white/10 transition">Log In</Link>
                    <Link href="/components/register" className="px-6 py-3 rounded-md border-2 border-white text-white font-semibold hover:bg-white/10 transition">Create Account</Link>
                  </>
                )}
              </div>
            </div>
            <div className="w-full md:w-2/5 relative aspect-video">
              <Image
                src="/Online-shopping-apps-in-Pakistan.webp"
                alt="Online shopping"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-contain"
              />
            </div>
        </div>
    </div>
  )
}

export default HomeBanner
