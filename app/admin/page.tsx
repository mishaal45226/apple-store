import Link from "next/link";
import Image from "next/image";
import moment from "moment";
import { redirect } from "next/navigation"
import { MdAdd, MdChevronRight } from "react-icons/md";
import getProducts from "@/actions/getProducts";
import getOrders from "@/actions/getOrders";
import getUsers from "@/actions/getUsers";
import getGraphData from "@/actions/getGraphData";
import { getCurrentUser } from "@/actions/getCurrentUser";
import Summary from "./Summary";
import BarGraph, { StatusDoughnut } from "./BarGraph";
import AdminHeader from "../components/admin/AdminHeader";
import AutomationWatcher from "../components/admin/AutomationWatcher";
import UpcomingUpdates from "../components/admin/UpcomingUpdates";
import { DeliveryBadge, PaymentBadge } from "../components/orders/StatusBadges";
import { formatPrice } from "@/utils/formatPrice";
import { readAutomationConfig } from "@/utils/orderStatus";

export const dynamic = "force-dynamic";

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"
}

const Admin = async() => {
  const currentUser = await getCurrentUser();
  if(!currentUser || currentUser.role !== 'ADMIN'){
    redirect('/account')
  }
  const [products, orders, users, graphData] = await Promise.all([
    getProducts({category:null}), getOrders(), getUsers(), getGraphData(),
  ])
  const config = readAutomationConfig()

  const counts = {
    pending: orders.filter((o) => (o.deliveryStatus || "pending") === "pending").length,
    dispatched: orders.filter((o) => o.deliveryStatus === "dispatched").length,
    delivered: orders.filter((o) => o.deliveryStatus === "delivered").length,
  }
  const weekTotal = graphData.reduce((a, d) => a + d.totalAmount, 0)

  // best sellers by quantity, from real orders
  const sold = new Map<string, { name: string; image: string; qty: number }>()
  orders.forEach((o) => (o.products || []).forEach((p: any) => {
    const e = sold.get(p.id) || { name: p.name, image: p.selectedImg?.image, qty: 0 }
    e.qty += p.quantity; sold.set(p.id, e)
  }))
  const top = Array.from(sold.entries()).sort((a, b) => b[1].qty - a[1].qty).slice(0, 4)
  const outOfStock = products.filter((p: any) => !p.inStock)

  const upcoming = orders.map((o) => ({
    id: o.id, customer: o.user?.name || o.contactName || o.user?.email || "Customer", status: o.status, deliveryStatus: o.deliveryStatus,
    paymentMethod: o.paymentMethod, createDate: o.createDate, paidAt: o.paidAt, dispatchedAt: o.dispatchedAt, autoStatus: o.autoStatus,
  }))

  return (
    <div className="p-4 sm:p-6 lg:p-10">
      <AdminHeader title={`${greeting()}, ${currentUser.name?.split(" ")[0] || "admin"}`} text="Here's how the store is doing. Order statuses move on their own; you can still change any of them by hand.">
        <AutomationWatcher config={config}/>
        <Link href="/admin/add-products" className="btn-primary"><MdAdd size={20}/> Add product</Link>
      </AdminHeader>

      <div className="mt-8"><Summary orders={orders} users={users as any[]}/></div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section aria-labelledby="sales-h" className="rounded-well bg-white p-6 ring-1 ring-line xl:col-span-2">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="sales-h" className="font-display text-xl font-bold">Sales, last 7 days</h2>
              <p className="text-sm text-ink-muted">Paid orders only</p>
            </div>
            <p className="tabular text-right font-display text-2xl font-bold">{formatPrice(weekTotal)}</p>
          </div>
          <div className="mt-6 h-[280px]"><BarGraph data={graphData}/></div>
        </section>

        <section aria-labelledby="status-h" className="rounded-well bg-white p-6 ring-1 ring-line">
          <h2 id="status-h" className="font-display text-xl font-bold">Delivery status</h2>
          <p className="text-sm text-ink-muted">All orders</p>
          <div className="mx-auto mt-4 h-[190px] w-[190px]"><StatusDoughnut counts={counts}/></div>
          <ul className="mt-5 space-y-2 text-sm">
            {[["Processing", counts.pending, "#cdc1ff"], ["Dispatched", counts.dispatched, "#2563c9"], ["Delivered", counts.delivered, "#138a5e"]].map(([l, n, c]) => (
              <li key={l as string} className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full" style={{ background: c as string }}/>
                <span className="flex-1 font-semibold">{l}</span>
                <span className="tabular font-bold">{n as number}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section aria-labelledby="recent-h" className="rounded-well bg-white p-6 ring-1 ring-line xl:col-span-2">
          <div className="flex items-center justify-between">
            <h2 id="recent-h" className="font-display text-xl font-bold">Latest orders</h2>
            <Link href="/admin/manage-orders" className="link flex items-center text-sm">All orders <MdChevronRight size={18}/></Link>
          </div>
          {orders.length === 0 ? (
            <p className="mt-4 rounded-field bg-mist p-6 text-center text-ink-muted">No orders yet. They appear here as soon as a customer checks out.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead>
                  <tr className="text-xs text-ink-muted">
                    <th className="pb-3 font-bold">Order</th><th className="pb-3 font-bold">Customer</th><th className="pb-3 font-bold">Total</th><th className="pb-3 font-bold">Payment</th><th className="pb-3 font-bold">Delivery</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {orders.slice(0, 6).map((o) => (
                    <tr key={o.id} className="hover:bg-mist/60">
                      <td className="py-3"><Link href={`/order/${o.id}`} className="font-bold hover:underline">#{o.id.slice(-8).toUpperCase()}</Link><div className="text-xs text-ink-muted">{moment(o.createDate).fromNow()}</div></td>
                      <td className="py-3"><div className="font-semibold">{o.user?.name || o.contactName || "Customer"}</div><div className="text-xs text-ink-muted">{o.address?.city}</div></td>
                      <td className="tabular py-3 font-bold">{formatPrice(o.amount / 100)}</td>
                      <td className="py-3"><PaymentBadge order={o}/></td>
                      <td className="py-3"><DeliveryBadge status={o.deliveryStatus}/></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="flex flex-col gap-6">
          <section aria-labelledby="next-h" className="rounded-well bg-white p-6 ring-1 ring-line">
            <h2 id="next-h" className="font-display text-xl font-bold">Coming up automatically</h2>
            <p className="mb-3 text-sm text-ink-muted">Dispatch after {config.dispatchAfterMin} min, delivery {config.deliverAfterMin} min later</p>
            <UpcomingUpdates orders={upcoming} config={config}/>
          </section>

          <section aria-labelledby="top-h" className="rounded-well bg-white p-6 ring-1 ring-line">
            <h2 id="top-h" className="font-display text-xl font-bold">Best sellers</h2>
            {top.length === 0 ? <p className="mt-2 text-sm text-ink-muted">No sales yet.</p> : (
              <ul className="mt-3 flex flex-col gap-3">
                {top.map(([id, p]) => (
                  <li key={id} className="flex items-center gap-3">
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-mist"><Image src={p.image || "/placeholder.svg"} alt="" fill sizes="44px" className="photo-blend object-contain p-1"/></div>
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold">{p.name}</span>
                    <span className="tabular text-sm font-bold">{p.qty} sold</span>
                  </li>
                ))}
              </ul>
            )}
            {outOfStock.length > 0 && (
              <Link href="/admin/manage-products" className="mt-5 flex items-center justify-between rounded-field bg-bad-soft px-4 py-3 text-sm font-bold text-bad">
                {outOfStock.length} {outOfStock.length === 1 ? "product is" : "products are"} sold out <MdChevronRight size={18}/>
              </Link>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

export default Admin;
