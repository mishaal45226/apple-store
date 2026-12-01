import { MdAccessTime, MdCheck, MdOutlineLocalShipping } from "react-icons/md"
import { paymentStatusText } from "@/utils/payments"
import { deliveryLabel } from "@/utils/orderStatus"

// Same colours and words for statuses on every page (customer and admin).
const base = "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold"

export const PaymentBadge = ({ order }: { order: { status: string; paymentMethod?: string | null } }) =>
  order.status === "complete"
    ? <span className={`${base} bg-ok-soft text-ok`}><MdCheck size={14} aria-hidden="true"/> Paid</span>
    : <span className={`${base} bg-warn-soft text-warn`}><MdAccessTime size={14} aria-hidden="true"/> {paymentStatusText(order)}</span>

export const DeliveryBadge = ({ status }: { status?: string | null }) => {
  const s = status || "pending"
  if (s === "delivered") return <span className={`${base} bg-ok-soft text-ok`}><MdCheck size={14} aria-hidden="true"/> Delivered</span>
  if (s === "dispatched") return <span className={`${base} bg-info-soft text-info`}><MdOutlineLocalShipping size={14} aria-hidden="true"/> Dispatched</span>
  return <span className={`${base} bg-mist-deep text-ink`}><MdAccessTime size={14} aria-hidden="true"/> {deliveryLabel(s)}</span>
}
