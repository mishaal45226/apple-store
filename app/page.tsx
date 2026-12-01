export const revalidate = 0;

import Link from "next/link";
import Container from "./components/Container";
import HomeBanner from "./components/HomeBanner";
import ProductCard from "./components/products/ProductCard";
import getProducts, { IProductParams } from "@/actions/getProducts";
import { getCurrentUser } from "@/actions/getCurrentUser";

interface HomeProps{
  searchParams: IProductParams
}

export default async function Home({searchParams} : HomeProps) {
  const [products, currentUser] = await Promise.all([
    getProducts(searchParams),
    getCurrentUser(),
  ])

  const firstName = currentUser?.name?.split(" ")[0] || null
  const title = searchParams?.searchTerm
    ? `Results for "${searchParams.searchTerm}"`
    : searchParams?.category || "All Products"

  return (
    <div className="p-4 md:p-8">
     <Container>
        <HomeBanner userName={firstName} loggedIn={!!currentUser} isAdmin={currentUser?.role === "ADMIN"} />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
          {[
            ["100% Genuine", "Original products with warranty"],
            ["Nationwide Delivery", "Fast shipping across Pakistan"],
            ["Easy Payments", "EasyPaisa, JazzCash, card or cash on delivery"],
            ["Easy Returns", "Hassle-free replacement policy"],
          ].map(([t, d]) => (
            <div key={t} className="bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm">
              <div className="font-semibold text-purple-800">{t}</div>
              <div className="text-xs text-slate-500 mt-0.5">{d}</div>
            </div>
          ))}
        </div>

        <div id="products" className="scroll-mt-40">
          <div className="flex items-end justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
            <span className="text-sm text-slate-500">{products.length} {products.length === 1 ? "item" : "items"}</span>
          </div>

          {products.length === 0 ? (
            <div className="border border-dashed border-slate-300 rounded-xl bg-white py-16 px-6 text-center">
              <p className="text-xl font-semibold text-slate-700">No products found</p>
              <p className="text-slate-500 mt-2">Try another category or search, or clear the filters.</p>
              <div className="mt-6 flex flex-wrap gap-3 justify-center">
                <Link href="/" className="px-5 py-2 rounded-md bg-purple-700 text-white font-semibold hover:opacity-90">Show all products</Link>
                {currentUser?.role === "ADMIN" && (
                  <Link href="/admin/add-products" className="px-5 py-2 rounded-md border border-purple-700 text-purple-700 font-semibold hover:bg-purple-50">Add a product</Link>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-5 md:gap-8">
              {products.map((product:any) => (
                <ProductCard data={product} currentUser={currentUser} key={product.id}/>
              ))}
            </div>
          )}
        </div>
     </Container>
    </div>
  );
}
