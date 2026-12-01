import Link from "next/link"
import { FaFacebookF, FaInstagram, FaTiktok, FaYoutube, FaWhatsapp } from "react-icons/fa"
import Logo from "../Logo"
import { getCurrentUser } from "@/actions/getCurrentUser"
import { Categories } from "@/utils/Categories"

// Replace these with your real SmartTech profile links.
const SOCIAL = [
  { name: "Facebook",  href: "https://www.facebook.com/",  icon: FaFacebookF },
  { name: "Instagram", href: "https://www.instagram.com/", icon: FaInstagram },
  { name: "TikTok",    href: "https://www.tiktok.com/",    icon: FaTiktok },
  { name: "YouTube",   href: "https://www.youtube.com/",   icon: FaYoutube },
  { name: "WhatsApp",  href: "https://wa.me/",             icon: FaWhatsapp },
]

const PAYMENTS = ["Cash on delivery", "EasyPaisa", "JazzCash", "Visa", "Mastercard"]

const linkClass = "text-white/65 transition hover:text-white"

const Footer = async () => {
  const currentUser = await getCurrentUser()

  return (
    <footer className="mt-10 bg-ink text-sm text-white">
      <div className="shell">
        <div className="grid grid-cols-2 gap-10 py-14 md:grid-cols-4 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <Logo light />
            <p className="mt-5 max-w-sm leading-relaxed text-white/65">
              Genuine Apple products for Pakistan, with free delivery to every city, cash on delivery,
              and live order tracking.
            </p>
            <ul className="mt-6 flex gap-2">
              {SOCIAL.map(({ name, href, icon: Icon }) => (
                <li key={name}>
                  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={name}
                    className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white/80 transition hover:bg-volt hover:text-white">
                    <Icon size={16} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-sans text-[15px] font-bold">Shop</h3>
            <ul className="flex flex-col gap-3">
              {Categories.filter((c) => c.label !== "All").map((c) => (
                <li key={c.label}><Link href={`/?category=${encodeURIComponent(c.label)}`} className={linkClass}>{c.name}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-sans text-[15px] font-bold">Your account</h3>
            <ul className="flex flex-col gap-3">
              {currentUser ? (
                <>
                  <li><Link href="/account" className={linkClass}>My account</Link></li>
                  <li><Link href="/orders" className={linkClass}>Track my orders</Link></li>
                  <li><Link href="/cart" className={linkClass}>My cart</Link></li>
                  {currentUser.role === "ADMIN" && <li><Link href="/admin" className={linkClass}>Admin dashboard</Link></li>}
                </>
              ) : (
                <>
                  <li><Link href="/login" className={linkClass}>Log in</Link></li>
                  <li><Link href="/register" className={linkClass}>Create an account</Link></li>
                  <li><Link href="/cart" className={linkClass}>My cart</Link></li>
                </>
              )}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-sans text-[15px] font-bold">Help</h3>
            <ul className="flex flex-col gap-3">
              <li><Link href="/#faq" className={linkClass}>Delivery times</Link></li>
              <li><Link href="/#faq" className={linkClass}>Payment methods</Link></li>
              <li><Link href="/#faq" className={linkClass}>Warranty and PTA</Link></li>
              <li><Link href="/#faq" className={linkClass}>All questions</Link></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 py-6 md:flex-row md:items-center md:justify-between">
          <ul className="flex flex-wrap gap-2" aria-label="Payment methods we accept">
            {PAYMENTS.map((p) => (
              <li key={p} className="rounded-chip border border-white/15 px-2.5 py-1 text-xs font-semibold text-white/75">{p}</li>
            ))}
          </ul>
          <p className="text-white/55">&copy; {new Date().getFullYear()} SmartTech. All prices in Pakistani Rupees.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer;
