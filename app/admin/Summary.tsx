import { IconType } from "react-icons";
import { MdOutlineGroup, MdOutlineLocalShipping, MdOutlinePayments, MdOutlineReceiptLong } from "react-icons/md";
import { formatPrice } from "@/utils/formatPrice";
import { formatNumber } from "@/utils/formatNumber";

interface SummaryProps{
  orders: any[];
  users: any[];
}

const Card = ({ icon: Icon, label, value, note, tone }: { icon: IconType; label: string; value: string; note: string; tone: string }) => (
  <div className="rounded-well bg-white p-5 ring-1 ring-line">
    <div className="flex items-center justify-between">
      <span className="text-sm font-bold text-ink-muted">{label}</span>
      <span className={`grid h-10 w-10 place-items-center rounded-full ${tone}`}><Icon size={20} aria-hidden="true"/></span>
    </div>
    <div className="tabular mt-3 font-display text-[30px] font-bold leading-none tracking-tight">{value}</div>
    <p className="mt-2 text-[13px] text-ink-muted">{note}</p>
  </div>
)

// Key numbers at the top of the dashboard.
const Summary:React.FC<SummaryProps> = ({orders, users}) => {
  const paid = orders.filter((o) => o.status === 'complete')
  const revenue = paid.reduce((acc, o) => acc + o.amount / 100, 0)
  const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0)
  const today = orders.filter((o) => new Date(o.createDate) >= startOfDay).length
  const toDeliver = orders.filter((o) => o.deliveryStatus !== 'delivered').length
  const unpaid = orders.length - paid.length
  const customers = users.filter((u) => u.role !== 'ADMIN').length

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card icon={MdOutlinePayments} label="Revenue" value={formatPrice(revenue)} note={`From ${paid.length} paid ${paid.length === 1 ? "order" : "orders"}`} tone="bg-volt-50 text-volt"/>
      <Card icon={MdOutlineReceiptLong} label="Orders" value={formatNumber(orders.length)} note={`${today} placed today, ${unpaid} not paid yet`} tone="bg-info-soft text-info"/>
      <Card icon={MdOutlineLocalShipping} label="To deliver" value={formatNumber(toDeliver)} note="Processing or dispatched" tone="bg-warn-soft text-warn"/>
      <Card icon={MdOutlineGroup} label="Customers" value={formatNumber(customers)} note="Registered accounts" tone="bg-ok-soft text-ok"/>
    </div>
  )
}

export default Summary;
