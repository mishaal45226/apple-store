"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import ProductCard from "../products/ProductCard"
import { SafeUser } from "@/types"
import { averageRating } from "@/utils/catalog"
import { Categories } from "@/utils/Categories"

type Sort = "featured" | "price-asc" | "price-desc" | "rating" | "name"

const SORTS: { value: Sort; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Customer rating" },
  { value: "name", label: "Name (A–Z)" },
]

interface Props {
  products: any[]
  currentUser: SafeUser | null
  activeCategory?: string | null
  showCategoryChips?: boolean
  isAdmin?: boolean
}

// Product grid with a small toolbar: sort, hide sold-out items, and category chips.
// All choices are visible at once (recognition over recall) and the result count updates live.
const ProductBrowser = ({ products, currentUser, activeCategory, showCategoryChips = true, isAdmin }: Props) => {
  const [sort, setSort] = useState<Sort>("featured")
  const [inStockOnly, setInStockOnly] = useState(false)

  const list = useMemo(() => {
    let l = [...products]
    if (inStockOnly) l = l.filter((p) => p.inStock)
    switch (sort) {
      case "price-asc": l.sort((a, b) => a.price - b.price); break
      case "price-desc": l.sort((a, b) => b.price - a.price); break
      case "rating": l.sort((a, b) => averageRating(b.reviews) - averageRating(a.reviews) || (b.reviews?.length || 0) - (a.reviews?.length || 0)); break
      case "name": l.sort((a, b) => a.name.localeCompare(b.name)); break
    }
    return l
  }, [products, sort, inStockOnly])

  return (
    <div>
      <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {showCategoryChips ? (
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
            {Categories.map((c) => {
              const active = (activeCategory ?? "All") === c.label
              return (
                <Link
                  key={c.label}
                  href={c.label === "All" ? "/#shop" : `/?category=${encodeURIComponent(c.label)}`}
                  scroll={c.label !== "All"}
                  aria-current={active ? "true" : undefined}
                  className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition
                    ${active ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink/40"}`}
                >
                  {c.name}
                </Link>
              )
            })}
          </div>
        ) : <span/>}
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <label className="flex cursor-pointer items-center gap-2 rounded-full border border-line px-4 py-2 font-semibold hover:border-ink/40">
            <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} className="h-4 w-4 accent-volt"/>
            In stock only
          </label>
          <label className="flex items-center gap-2 font-semibold">
            <span className="text-ink-muted">Sort by</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-10 cursor-pointer rounded-full border border-line bg-white pl-4 pr-9 font-semibold focus:border-volt focus:shadow-ring focus:outline-none">
              {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </label>
          <span className="text-ink-muted" aria-live="polite">{list.length} {list.length === 1 ? "product" : "products"}</span>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="rounded-panel bg-mist px-6 py-16 text-center">
          <p className="font-display text-2xl font-bold">Nothing matches these filters</p>
          <p className="mt-2 text-ink-muted">Turn off &ldquo;In stock only&rdquo; or pick another category.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {inStockOnly && <button className="btn-dark" onClick={() => setInStockOnly(false)}>Show sold-out items</button>}
            <Link href="/" className="btn-outline">See all products</Link>
            {isAdmin && <Link href="/admin/add-products" className="btn-outline">Add a product</Link>}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {list.map((product, i) => (
            <ProductCard key={product.id} data={product} currentUser={currentUser} priority={i < 4}/>
          ))}
        </div>
      )}
    </div>
  )
}

export default ProductBrowser
