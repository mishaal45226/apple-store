"use client"

import Link from "next/link"
import Image from "next/image"
import moment from "moment"
import { useState } from "react"
import { Order } from "@prisma/client"
import { formatPrice } from "@/utils/formatPrice"
import { paymentLabel } from "@/utils/payments"
import { AutomationConfig } from "@/utils/orderStatus"
import OrderTracker from "@/app/components/orders/OrderTracker"
import { DeliveryBadge, PaymentBadge } from "@/app/components/orders/StatusBadges"

interface AllOrderProps{
  orders: Order[];
  config: AutomationConfig;
}

type Tab = "active" | "delivered" | "all"

const AllOrderShow:React.FC<AllOrderProps> = ({orders, config}) => {
  const active = orders.filter((o) => o.deliveryStatus !== "delivered")
  const delivered = orders.filter((o) => o.deliveryStatus === "delivered")
  const [tab, setTab] = useState<Tab>(active.length ? "active" : "all")
  const list = tab === "active" ? active : tab === "delivered" ? delivered : orders

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "active", label: "On the way", count: active.length },
    { id: "delivered", label: "Delivered", count: delivered.length },
    { id: "all", label: "All orders", count: orders.length },
  ]

  return (
    <div className="mx-auto max-w-[960px]">
      <h1 className="text-display font-bold">My orders</h1>
      <p className="mt-1 text-ink-muted">Statuses update automatically, no need to refresh.</p>

      {orders.length === 0 ? (
        <div className="mt-8 rounded-panel bg-mist px-6 py-16 text-center">
          <p className="font-display text-2xl font-bold">No orders yet</p>
          <p className="mt-2 text-ink-muted">When you place an order, you can follow it here from packing to delivery.</p>
          <Link href="/" className="btn-dark mt-6">Start shopping</Link>
        </div>
      ) : (
        <>
          <div role="tablist" aria-label="Filter orders" className="mt-6 flex gap-2 overflow-x-auto">
            {tabs.map((t) => (
              <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition ${tab === t.id ? "bg-ink text-white" : "bg-mist text-ink hover:bg-mist-deep"}`}>
                {t.label}
                <span className={`tabular rounded-full px-1.5 text-xs ${tab === t.id ? "bg-white/20" : "bg-white"}`}>{t.count}</span>
              </button>
            ))}
          </div>

          {list.length === 0 ? (
            <p className="mt-8 rounded-well bg-mist p-8 text-center text-ink-muted">No orders here.</p>
          ) : (
            <ul className="mt-6 flex flex-col gap-4">
              {list.map((order) => {
                const items = order.products || []
                const count = items.reduce((acc, item) => acc + (item.quantity || 0), 0)
                return (
                  <li key={order.id} className="panel overflow-hidden">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line bg-mist/60 px-5 py-4">
                      <div>
                        <Link href={`/order/${order.id}`} className="font-bold hover:underline">Order #{order.id.slice(-8).toUpperCase()}</Link>
                        <p suppressHydrationWarning className="text-sm text-ink-muted">{moment(order.createDate).format("D MMM YYYY, h:mm A")}, {paymentLabel(order.paymentMethod)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <PaymentBadge order={order}/>
                        <DeliveryBadge status={order.deliveryStatus}/>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 items-center gap-6 p-5 md:grid-cols-[1fr_1.3fr]">
                      <div className="flex items-center gap-3">
                        <div className="flex -space-x-3">
                          {items.slice(0, 3).map((item, i) => (
                            <div key={i} className="relative h-16 w-16 overflow-hidden rounded-field border-2 border-white bg-mist">
                              <Image src={item.selectedImg?.image || "/placeholder.svg"} alt={item.name} fill sizes="64px" className="photo-blend object-contain p-1.5"/>
                            </div>
                          ))}
                        </div>
                        <div className="min-w-0">
                          <p className="line-clamp-1 font-semibold">{items.map((i) => i.name).join(", ")}</p>
                          <p className="text-sm text-ink-muted">{count} {count === 1 ? "item" : "items"}, <span className="tabular font-bold text-ink">{formatPrice(order.amount / 100)}</span></p>
                        </div>
                      </div>
                      <OrderTracker order={order} config={config} compact/>
                    </div>
                    <div className="flex justify-end border-t border-line px-5 py-3">
                      <Link href={`/order/${order.id}`} className="btn-outline btn-sm">Order details</Link>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}
    </div>
  )
}

export default AllOrderShow;
