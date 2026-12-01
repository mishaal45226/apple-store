export const revalidate = 0;

import Link from "next/link";
import Container from "./components/Container";
import getProducts, { IProductParams } from "@/actions/getProducts";
import { getCurrentUser } from "@/actions/getCurrentUser";
import HeroCarousel, { HeroSlide } from "./components/home/HeroCarousel";
import ProductBrowser from "./components/home/ProductBrowser";
import ProductCard from "./components/products/ProductCard";
import { CategoryTiles, FeatureBanners, Faq, TrustStrip } from "./components/home/HomeSections";
import { categoryName } from "@/utils/Categories";
import { isNewArrival } from "@/utils/catalog";
import { MdChevronRight } from "react-icons/md";

interface HomeProps{
  searchParams: IProductParams
}

// Hero slides use the real product photos; tints come from each product's colour.
const SLIDES: Omit<HeroSlide, "href" | "price">[] = [
  {
    name: "iPhone 18 Pro", headline: "iPhone 18 Pro",
    text: "A20 Pro chip and a camera that changes its aperture like a real lens.",
    image: "/images/iphone-18-pro--burgundy.jpg", tint: "#f2e3e7", accent: "#55162a", colorName: "Burgundy",
    categoryHref: "/?category=Phone", categoryLabel: "Compare iPhones",
  },
  {
    name: "iPhone Air", headline: "iPhone Air",
    text: "The thinnest, lightest iPhone yet, with pro-level performance.",
    image: "/images/iphone-air--sky-blue.jpg", tint: "#e1edf8", accent: "#1d4569", colorName: "Sky Blue",
    categoryHref: "/?category=Phone", categoryLabel: "Compare iPhones",
  },
  {
    name: "MacBook Air 13-inch (M5)", headline: "MacBook Air",
    text: "Light, silent and fast. The everyday MacBook, now with M5.",
    image: "/images/macbook-air-13-inch-m5--midnight.jpg", tint: "#e5e7ee", accent: "#1f2638", colorName: "Midnight",
    categoryHref: "/?category=Laptop", categoryLabel: "See all MacBooks",
  },
]

export default async function Home({searchParams} : HomeProps) {
  const isListing = !!(searchParams?.searchTerm || searchParams?.category)
  const [products, currentUser] = await Promise.all([
    getProducts(searchParams),
    getCurrentUser(),
  ])
  const isAdmin = currentUser?.role === "ADMIN"

  // ------------------------------------------------------------ search results / category page
  if (isListing) {
    const term = searchParams.searchTerm
    const title = term ? `Results for “${term}”` : categoryName(searchParams.category)
    return (
      <div className="pb-20 pt-8">
        <Container>
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1 text-sm text-ink-muted">
            <Link href="/" className="hover:text-ink hover:underline">Home</Link>
            <MdChevronRight aria-hidden="true"/>
            <span aria-current="page" className="font-semibold text-ink">{term ? "Search" : title}</span>
          </nav>
          <h1 className="mb-8 text-display font-bold">{title}</h1>
          {products.length === 0 && term ? (
            <div className="rounded-panel bg-mist px-6 py-16 text-center">
              <p className="font-display text-2xl font-bold">No products match &ldquo;{term}&rdquo;</p>
              <p className="mt-2 text-ink-muted">Check the spelling, or try a shorter word like &ldquo;iPhone&rdquo;, &ldquo;MacBook&rdquo; or &ldquo;AirPods&rdquo;.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {["iPhone", "MacBook", "Watch", "AirPods"].map((s) => (
                  <Link key={s} href={`/?searchTerm=${s}`} className="btn-outline btn-sm">{s}</Link>
                ))}
                <Link href="/" className="btn-dark btn-sm">Browse all products</Link>
              </div>
            </div>
          ) : (
            <ProductBrowser products={products} currentUser={currentUser} activeCategory={searchParams.category || (term ? null : "All")} showCategoryChips={!term} isAdmin={isAdmin}/>
          )}
        </Container>
      </div>
    )
  }

  // ------------------------------------------------------------ landing page
  const byName = new Map(products.map((p: any) => [p.name, p]))
  const slides: HeroSlide[] = SLIDES.map((s) => {
    const p: any = byName.get(s.name)
    return { ...s, href: p ? `/product/${p.id}` : s.categoryHref, price: p?.price }
  })
  const counts = products.reduce((acc: Record<string, number>, p: any) => { acc[p.category] = (acc[p.category] || 0) + 1; return acc }, {})
  const newArrivals = products.filter((p: any) => isNewArrival(p.name) && p.inStock).slice(0, 4)
  const imac: any = products.find((p: any) => p.name.startsWith("iMac"))
  const mbp: any = products.find((p: any) => p.name.startsWith("MacBook Pro"))

  return (
    <div className="pb-20 pt-5">
      <Container className="flex flex-col gap-16 md:gap-20">
        <HeroCarousel slides={slides}/>
        <CategoryTiles counts={counts}/>
        <TrustStrip/>

        {newArrivals.length > 0 && (
          <section aria-labelledby="new-heading">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <h2 id="new-heading" className="text-display font-bold">Just launched</h2>
                <p className="mt-2 text-ink-muted">The newest iPhone, Mac and Watch models, in stock now.</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
              {newArrivals.map((p: any) => <ProductCard key={p.id} data={p} currentUser={currentUser}/>)}
            </div>
          </section>
        )}

        <FeatureBanners
          imacHref={imac ? `/product/${imac.id}` : "/?category=Desktop"}
          macbookHref={mbp ? `/product/${mbp.id}` : "/?category=Laptop"}
        />

        <section id="shop" aria-labelledby="shop-heading" className="scroll-mt-44">
          <div className="mb-6">
            <h2 id="shop-heading" className="text-display font-bold">Shop all products</h2>
            <p className="mt-2 text-ink-muted">Every price includes free delivery across Pakistan.</p>
          </div>
          {products.length === 0 ? (
            <div className="rounded-panel bg-mist px-6 py-16 text-center">
              <p className="font-display text-2xl font-bold">No products yet</p>
              <p className="mt-2 text-ink-muted">Products added in the admin dashboard appear here.</p>
              {isAdmin && <Link href="/admin/add-products" className="btn-dark mt-6">Add a product</Link>}
            </div>
          ) : (
            <ProductBrowser products={products} currentUser={currentUser} activeCategory="All" showCategoryChips={false} isAdmin={isAdmin}/>
          )}
        </section>

        <Faq/>
      </Container>
    </div>
  );
}
