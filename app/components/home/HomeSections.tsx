import Image from "next/image"
import Link from "next/link"
import { MdOutlineLocalShipping, MdOutlinePayments, MdOutlineVerified, MdOutlineCached } from "react-icons/md"
import { Categories } from "@/utils/Categories"

// ---------------------------------------------------------------- category tiles
export const CategoryTiles = ({ counts }: { counts: Record<string, number> }) => (
  <section aria-labelledby="cat-heading">
    <div className="mb-6 flex items-end justify-between gap-4">
      <h2 id="cat-heading" className="text-display font-bold">Shop by category</h2>
      <Link href="/#shop" className="link hidden text-sm sm:inline">See every product</Link>
    </div>
    <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-5 [scrollbar-width:none]">
      {Categories.filter((c) => c.image).map((c) => (
        <li key={c.label} className="w-[46%] shrink-0 snap-start sm:w-auto">
          <Link href={`/?category=${encodeURIComponent(c.label)}`} className="group block h-full rounded-well bg-mist p-4 transition hover:bg-mist-deep">
            <div className="relative aspect-[4/3]">
              <Image src={c.image!} alt="" fill sizes="(max-width: 640px) 45vw, 20vw" className="photo-blend object-contain transition duration-500 group-hover:scale-105"/>
            </div>
            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-2">
              <span className="font-display text-lg font-bold">{c.name}</span>
              <span className="tabular whitespace-nowrap text-xs font-semibold text-ink-muted">{counts[c.label] ?? 0} products</span>
            </div>
            <p className="mt-0.5 text-[13px] text-ink-muted">{c.blurb}</p>
          </Link>
        </li>
      ))}
    </ul>
  </section>
)

// ---------------------------------------------------------------- trust strip
const PROMISES = [
  { icon: MdOutlineLocalShipping, title: "Free delivery", text: "To every city in Pakistan, usually in 2–4 days" },
  { icon: MdOutlinePayments, title: "Pay your way", text: "Cash on delivery, EasyPaisa, JazzCash or card" },
  { icon: MdOutlineVerified, title: "Genuine and PTA approved", text: "Official Apple distributor warranty" },
  { icon: MdOutlineCached, title: "Easy replacement", text: "Faulty on arrival? We replace it" },
]

export const TrustStrip = () => (
  <section aria-label="Why shop with us" className="rounded-panel border border-line">
    <ul className="grid grid-cols-1 divide-y divide-line sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
      {PROMISES.map(({ icon: Icon, title, text }, i) => (
        <li key={title} className={`flex items-start gap-4 p-6 ${i > 1 ? "sm:border-t sm:border-line lg:border-t-0" : ""}`}>
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-volt-50 text-volt"><Icon size={22} aria-hidden="true"/></span>
          <div>
            <p className="font-bold">{title}</p>
            <p className="mt-0.5 text-sm text-ink-muted">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  </section>
)

// ---------------------------------------------------------------- two editorial banners with real photos
export const FeatureBanners = ({ imacHref, macbookHref }: { imacHref: string; macbookHref: string }) => (
  <section aria-label="Featured collections" className="grid grid-cols-1 gap-4 lg:grid-cols-[1.25fr_1fr]">
    <Link href={imacHref} className="group relative block min-h-[380px] overflow-hidden rounded-panel bg-ink text-white">
      <Image src="/images/imac-24-inch-m4--pink.jpg" alt="Pink iMac on a desk" fill sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover transition duration-700 group-hover:scale-[1.03]"/>
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"/>
      <div className="absolute inset-x-0 bottom-0 p-7 md:p-9">
        <h3 className="font-display text-4xl font-bold leading-none md:text-5xl">iMac in seven colours</h3>
        <p className="mt-3 max-w-md text-white/85">The M4 all-in-one for home and studio. Pick the colour that suits your room.</p>
        <span className="btn-light mt-5">Shop iMac</span>
      </div>
    </Link>
    <Link href={macbookHref} className="group relative block min-h-[380px] overflow-hidden rounded-panel bg-[#9b9b99]">
      <Image src="/images/macbook-pro-14-inch-m5--silver.jpg" alt="MacBook on a cutting mat" fill sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover transition duration-700 group-hover:scale-[1.03]"/>
      <div className="absolute inset-0 bg-gradient-to-b from-white/85 via-white/30 to-transparent"/>
      <div className="absolute inset-x-0 top-0 p-7 md:p-9">
        <h3 className="font-display text-4xl font-bold leading-none text-ink md:text-5xl">Made for makers</h3>
        <p className="mt-3 max-w-sm text-ink/80">MacBook Pro with M5 for editing, coding and design work.</p>
        <span className="btn-dark mt-5">Shop MacBook Pro</span>
      </div>
    </Link>
  </section>
)

// ---------------------------------------------------------------- FAQ (native details = keyboard accessible)
const FAQ = [
  { q: "How long does delivery take?", a: "Most orders arrive in 2–4 working days anywhere in Pakistan. You can follow every step from My orders: your order moves from Processing to Dispatched to Delivered automatically, and the page shows when each step happened." },
  { q: "Which payment methods can I use?", a: "Cash on delivery, EasyPaisa, JazzCash, and Visa or Mastercard. Cash on delivery, EasyPaisa and JazzCash are available for addresses inside Pakistan." },
  { q: "Will I get a confirmation?", a: "Yes. As soon as your order is placed we email a confirmation with your order number, items, total and delivery address to the email on your account." },
  { q: "Are the products genuine and PTA approved?", a: "Every product is a genuine Apple product with the official distributor warranty. iPhones are PTA approved." },
  { q: "Do I need an account to shop?", a: "You can browse and fill your cart without an account. We ask you to log in or sign up at checkout so you can track your order and receive the confirmation email." },
  { q: "How do I leave a review?", a: "Once an order is delivered, open the product page or your order details and rate the product. Only customers who received the product can review it." },
]

export const Faq = () => (
  <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-40 grid grid-cols-1 gap-8 lg:grid-cols-[0.8fr_1.2fr]">
    <div>
      <h2 id="faq-heading" className="text-display font-bold">Questions, answered</h2>
      <p className="mt-3 max-w-sm text-ink-muted">Can&apos;t find what you need? Your order page always shows the latest status of your delivery.</p>
    </div>
    <div className="divide-y divide-line border-y border-line">
      {FAQ.map(({ q, a }) => (
        <details key={q} className="group py-1">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[17px] font-bold [&::-webkit-details-marker]:hidden">
            {q}
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-mist text-lg transition group-open:rotate-45" aria-hidden="true">+</span>
          </summary>
          <p className="max-w-[65ch] pb-5 leading-relaxed text-ink-muted">{a}</p>
        </details>
      ))}
    </div>
  </section>
)
