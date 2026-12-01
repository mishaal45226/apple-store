"use client"

import Link from "next/link"
import Image from "next/image"
import moment from "moment"
import { Order } from "@prisma/client"
import { formatPrice } from "@/utils/formatPrice"
import Status from "@/app/components/Status"
import { paymentLabel, paymentStatusText } from "@/utils/payments"
import { MdAccessTimeFilled, MdDeliveryDining, MdDone } from "react-icons/md"

interface AllOrderProps{
    orders: Order[];
}

const PaymentBadge = ({order}:{order: Order}) => {
  return order.status === "complete"
    ? <Status text="Paid" icon={MdDone} bg="bg-green-100" color="text-green-700"/>
    : <Status text={paymentStatusText(order)} icon={MdAccessTimeFilled} bg="bg-slate-200" color="text-slate-700"/>
}

const DeliveryBadge = ({status}:{status?: string | null}) => {
  if(status === "delivered") return <Status text="Delivered" icon={MdDone} bg="bg-green-100" color="text-green-700"/>
  if(status === "dispatched") return <Status text="Dispatched" icon={MdDeliveryDining} bg="bg-pink-100" color="text-pink-700"/>
  return <Status text="Processing" icon={MdAccessTimeFilled} bg="bg-slate-200" color="text-slate-700"/>
}

const AllOrderShow:React.FC<AllOrderProps> = ({orders}) => {

  return (
    <div className="max-w-[900px] mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">My Orders</h1>
        <p className="text-slate-500 mt-1">Track the orders you have placed.</p>
      </div>

      {(!orders || orders.length === 0) ? (
        <div className="border border-dashed border-slate-300 rounded-xl bg-white py-16 px-6 text-center">
          <p className="text-xl font-semibold text-slate-700">You have not placed any orders yet</p>
          <p className="text-slate-500 mt-2">When you buy something, it will show up here.</p>
          <Link href="/" className="inline-block mt-6 px-5 py-2 rounded-md bg-purple-700 text-white font-semibold hover:opacity-90">Start shopping</Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map((order) => {
            const items = order.products || []
            const itemCount = items.reduce((acc, item) => acc + (item.quantity || 0), 0)
            return (
              <div key={order.id} className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 md:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold text-slate-800">Order #{order.id.slice(-8).toUpperCase()}</div>
                    <div className="text-sm text-slate-500">Placed on {moment(order.createDate).format("DD MMM YYYY, h:mm A")}</div>
                    <div className="text-sm text-slate-500">Payment: {paymentLabel(order.paymentMethod)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-slate-500">Total</div>
                    <div className="text-xl font-bold text-purple-800">{formatPrice(order.amount / 100)}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-4">
                  {items.slice(0, 4).map((item, index) => (
                    <div key={index} className="relative h-14 w-14 rounded-md bg-slate-50 border border-slate-200 overflow-hidden">
                      <Image
                        src={item.selectedImg?.image || "/placeholder.svg"}
                        alt={item.name}
                        fill
                        sizes="56px"
                        className="object-contain p-1"
                      />
                    </div>
                  ))}
                  {items.length > 4 && <span className="text-sm text-slate-500">+{items.length - 4} more</span>}
                  <span className="ml-2 text-sm text-slate-500">{itemCount} {itemCount === 1 ? "item" : "items"}</span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-slate-100">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <PaymentBadge order={order}/>
                    <DeliveryBadge status={order.deliveryStatus}/>
                  </div>
                  <Link href={`/order/${order.id}`} className="px-4 py-2 rounded-md border border-purple-700 text-purple-700 text-sm font-semibold hover:bg-purple-50 transition">
                    View details
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default AllOrderShow;
