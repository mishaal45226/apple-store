import React from 'react'
import Link from "next/link"
import { FaFacebookF, FaInstagram, FaTwitter, FaYoutube, FaLinkedinIn } from "react-icons/fa"
import Container from "../Container"
import Logo from "../Logo"
import { getCurrentUser } from "@/actions/getCurrentUser"

// Replace these with your real SmartTech profile links.
const SOCIAL = [
  { name: "Facebook",  href: "https://www.facebook.com/",  icon: FaFacebookF },
  { name: "Instagram", href: "https://www.instagram.com/", icon: FaInstagram },
  { name: "Twitter",   href: "https://twitter.com/",       icon: FaTwitter },
  { name: "YouTube",   href: "https://www.youtube.com/",   icon: FaYoutube },
  { name: "LinkedIn",  href: "https://www.linkedin.com/",  icon: FaLinkedinIn },
]

// "category" must match the category names used in your products.
const SHOP = [
  { label: "Phones",      category: "Phone" },
  { label: "Laptops",     category: "Laptop" },
  { label: "Desktops",    category: "Desktop" },
  { label: "Watches",     category: "Watch" },
  { label: "Accessories", category: "Accesories" },
]

const linkClass = "text-slate-400 hover:text-white transition"

const Footer = async () => {
  const currentUser = await getCurrentUser()

  return (
    <footer className="bg-slate-900 text-slate-300 text-sm mt-16">
      <div className="h-1 bg-gradient-to-r from-violet-500 via-fuchsia-500 to-purple-700" />
      <Container>
        <div className="px-2 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 py-12">

            {/* Brand + about + social */}
            <div className="lg:col-span-2">
              <Logo light />
              <p className="mt-4 max-w-md leading-relaxed text-slate-400">
                SmartTech is your one-stop shop for the latest phones, laptops, watches and
                accessories, with secure checkout and a simple shopping experience.
              </p>
              <div className="flex gap-3 mt-6">
                {SOCIAL.map(({ name, href, icon: Icon }) => (
                  <a
                    key={name}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={name}
                    title={name}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 text-slate-300 hover:bg-purple-600 hover:text-white transition"
                  >
                    <Icon size={16} />
                  </a>
                ))}
              </div>
            </div>

            {/* Shop */}
            <div>
              <h3 className="text-white font-semibold text-base mb-4">Shop</h3>
              <ul className="flex flex-col gap-2.5">
                {SHOP.map((item) => (
                  <li key={item.category}>
                    <Link href={`/?category=${item.category}`} className={linkClass}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Account */}
            <div>
              <h3 className="text-white font-semibold text-base mb-4">Quick Links</h3>
              <ul className="flex flex-col gap-2.5">
                <li><Link href="/" className={linkClass}>Home</Link></li>
                {currentUser ? (
                  <>
                    <li><Link href="/account" className={linkClass}>My Account</Link></li>
                    <li><Link href="/orders" className={linkClass}>My Orders</Link></li>
                    <li><Link href="/cart" className={linkClass}>My Cart</Link></li>
                    {currentUser.role === "ADMIN" && (
                      <li><Link href="/admin" className={linkClass}>Admin Dashboard</Link></li>
                    )}
                  </>
                ) : (
                  <>
                    <li><Link href="/login" className={linkClass}>Log In</Link></li>
                    <li><Link href="/components/register" className={linkClass}>Sign Up</Link></li>
                  </>
                )}
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-700 py-6 flex flex-col md:flex-row items-center justify-between gap-2 text-slate-400">
            <p>&copy; {new Date().getFullYear()} SmartTech. All rights reserved.</p>
            <p>Unauthorized use prohibited.</p>
          </div>
        </div>
      </Container>
    </footer>
  )
}

export default Footer;
