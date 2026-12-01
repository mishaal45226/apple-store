"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Order, User } from "@prisma/client"
import { DataGrid, GridColDef } from "@mui/x-data-grid"
import axios from "axios"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import moment from "moment"
import { MdOutlineVisibility, MdSearch } from "react-icons/md"
import AdminHeader from "@/app/components/admin/AdminHeader"
import AutomationWatcher from "@/app/components/admin/AutomationWatcher"
import { formatPrice } from "@/utils/formatPrice"
import { paymentLabel } from "@/utils/payments"
import { AutomationConfig, countdownText, isReadyToShip, plannedStep } from "@/utils/orderStatus"

type ExtendedOrder = Order & { user: Pick<User, "id" | "name" | "email"> }

interface ManageOrderClientProps {
  orders: ExtendedOrder[]
  config: AutomationConfig
}

type Tab = "all" | "unpaid" | "pending" | "dispatched" | "delivered"

const selectTone = (kind: "pay" | "del", v: string) =>
  kind === "pay"
    ? v === "complete" ? "bg-ok-soft text-ok" : "bg-warn-soft text-warn"
    : v === "delivered" ? "bg-ok-soft text-ok" : v === "dispatched" ? "bg-info-soft text-info" : "bg-mist-deep text-ink"

// Small live countdown under the delivery status (own timer, so the table doesn't re-render every second)
const AutoNote = ({ order, config }: { order: ExtendedOrder; config: AutomationConfig }) => {
  const [now, setNow] = useState(Date.now())
  const step = plannedStep(order, config)
  useEffect(() => {
    if (!step) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [step])

  if ((order.deliveryStatus || "pending") === "delivered") return <span className="text-ink-faint">Completed</span>
  if (order.autoStatus === false) return <span className="text-ink-muted">Paused, update by hand</span>
  if (!config.enabled) return <span className="text-ink-muted">Manual</span>
  if (!isReadyToShip(order)) return <span className="text-warn">Waits for payment</span>
  if (!step) return null
  return <span suppressHydrationWarning className="font-semibold text-volt">{step.next === "dispatched" ? "Dispatch" : "Delivery"} {countdownText(step.at - now)}</span>
}

const ManageOrderClient: React.FC<ManageOrderClientProps> = ({ orders, config }) => {
  const router = useRouter()
  const [savingId, setSavingId] = useState<string | null>(null)
  const [tab, setTab] = useState<Tab>("all")
  const [query, setQuery] = useState("")

  const updateOrder = async (id: string, patch: { status?: string; deliveryStatus?: string; autoStatus?: boolean }, message: string) => {
    setSavingId(id)
    try {
      await axios.put("/api/order", { id, ...patch })
      toast.success(message)
      router.refresh()
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "The order couldn't be updated. Try again.")
    }
    setSavingId(null)
  }

  const counts = useMemo(() => ({
    all: orders.length,
    unpaid: orders.filter((o) => o.status !== "complete").length,
    pending: orders.filter((o) => (o.deliveryStatus || "pending") === "pending").length,
    dispatched: orders.filter((o) => o.deliveryStatus === "dispatched").length,
    delivered: orders.filter((o) => o.deliveryStatus === "delivered").length,
  }), [orders])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return orders.filter((o) => {
      const ds = o.deliveryStatus || "pending"
      if (tab === "unpaid" && o.status === "complete") return false
      if (tab !== "all" && tab !== "unpaid" && ds !== tab) return false
      if (!q) return true
      return [o.id.slice(-8), o.user?.name, o.user?.email, o.contactName, o.contactPhone, o.address?.city]
        .filter(Boolean).some((v) => String(v).toLowerCase().includes(q))
    })
  }, [orders, tab, query])

  const rows = visible.map((o) => ({ id: o.id, order: o }))
  const no = (id: string) => "#" + id.slice(-8).toUpperCase()

  const columns: GridColDef[] = [
    {
      field: "order", headerName: "Order", width: 120, sortable: false,
      renderCell: ({ row }) => (
        <div className="leading-tight">
          <Link href={`/order/${row.id}`} className="font-bold hover:underline">{no(row.id)}</Link>
          <div suppressHydrationWarning className="text-xs text-ink-muted">{moment(row.order.createDate).format("D MMM, h:mm A")}</div>
        </div>
      ),
    },
    {
      field: "customer", headerName: "Customer", flex: 1, minWidth: 150, sortable: false,
      renderCell: ({ row }) => (
        <div className="min-w-0 leading-tight">
          <div className="truncate font-semibold">{row.order.user?.name || row.order.contactName || "Customer"}</div>
          <div className="truncate text-xs text-ink-muted">{row.order.address?.city}{row.order.contactPhone ? `, ${row.order.contactPhone}` : ""}</div>
        </div>
      ),
    },
    {
      field: "items", headerName: "Items", width: 110, sortable: false,
      renderCell: ({ row }) => {
        const items = row.order.products || []
        return (
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {items.slice(0, 2).map((it: any, i: number) => (
                <div key={i} className="relative h-10 w-10 overflow-hidden rounded-lg border-2 border-white bg-mist">
                  <Image src={it.selectedImg?.image || "/placeholder.svg"} alt={it.name} fill sizes="40px" className="photo-blend object-contain p-0.5"/>
                </div>
              ))}
            </div>
            <span className="text-xs text-ink-muted">{items.reduce((a: number, i: any) => a + i.quantity, 0)}</span>
          </div>
        )
      },
    },
    {
      field: "amount", headerName: "Total", width: 120,
      valueGetter: (p) => p.row.order.amount,
      renderCell: ({ row }) => <span className="tabular font-bold">{formatPrice(row.order.amount / 100)}</span>,
    },
    {
      field: "payment", headerName: "Payment", width: 160, sortable: false,
      renderCell: ({ row }) => (
        <div className="w-full leading-tight">
          <select
            aria-label={`Payment status of ${no(row.id)}`}
            value={row.order.status}
            disabled={savingId === row.id}
            onKeyDown={(e) => e.stopPropagation()}
            onChange={(e) => updateOrder(row.id, { status: e.target.value }, e.target.value === "complete" ? `${no(row.id)} marked as paid` : `${no(row.id)} marked as not paid`)}
            className={`w-full cursor-pointer rounded-lg border-0 px-2 py-1.5 text-[13px] font-bold ${selectTone("pay", row.order.status)}`}
          >
            <option value="pending">Not paid</option>
            <option value="complete">Paid</option>
          </select>
          <div className="mt-1 truncate text-[11px] text-ink-muted">{paymentLabel(row.order.paymentMethod)}</div>
        </div>
      ),
    },
    {
      field: "delivery", headerName: "Delivery", width: 195, sortable: false,
      renderCell: ({ row }) => {
        const ds = row.order.deliveryStatus || "pending"
        return (
          <div className="w-full leading-tight">
            <select
              aria-label={`Delivery status of ${no(row.id)}`}
              value={ds}
              disabled={savingId === row.id}
              onKeyDown={(e) => e.stopPropagation()}
              onChange={(e) => updateOrder(row.id, { deliveryStatus: e.target.value }, `${no(row.id)} set to ${e.target.value === "pending" ? "processing" : e.target.value}`)}
              className={`w-full cursor-pointer rounded-lg border-0 px-2 py-1.5 text-[13px] font-bold ${selectTone("del", ds)}`}
            >
              <option value="pending">Processing</option>
              <option value="dispatched">Dispatched</option>
              <option value="delivered">Delivered</option>
            </select>
            <div className="mt-1 truncate text-[11px]"><AutoNote order={row.order} config={config}/></div>
          </div>
        )
      },
    },
    {
      field: "auto", headerName: "Auto", width: 76, sortable: false,
      renderCell: ({ row }) => {
        const on = row.order.autoStatus !== false
        const done = (row.order.deliveryStatus || "pending") === "delivered"
        return (
          <button
            type="button"
            role="switch"
            aria-checked={on}
            aria-label={`Automatic updates for ${no(row.id)}`}
            title={on ? "Status moves on automatically. Click to pause." : "Paused. Click to let it move on automatically."}
            disabled={savingId === row.id || done || !config.enabled}
            onClick={() => updateOrder(row.id, { autoStatus: !on }, on ? `Automatic updates paused for ${no(row.id)}` : `Automatic updates resumed for ${no(row.id)}`)}
            className={`relative h-6 w-11 rounded-full transition disabled:opacity-40 ${on ? "bg-volt" : "bg-mist-deep"}`}
          >
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`}/>
          </button>
        )
      },
    },
    {
      field: "view", headerName: "", width: 60, sortable: false,
      renderCell: ({ row }) => (
        <Link href={`/order/${row.id}`} aria-label={`Open ${no(row.id)}`} className="grid h-9 w-9 place-items-center rounded-full text-ink-muted hover:bg-mist hover:text-ink">
          <MdOutlineVisibility size={20}/>
        </Link>
      ),
    },
  ]

  const tabs: { id: Tab; label: string }[] = [
    { id: "all", label: "All" },
    { id: "unpaid", label: "Not paid" },
    { id: "pending", label: "Processing" },
    { id: "dispatched", label: "Dispatched" },
    { id: "delivered", label: "Delivered" },
  ]

  return (
    <div>
      <AdminHeader title="Orders" text={config.enabled
        ? `Paid and cash-on-delivery orders move to Dispatched ${config.dispatchAfterMin} min after they are placed, then to Delivered ${config.deliverAfterMin} min later. Cash on delivery becomes Paid on delivery. Use the switch to pause any order.`
        : "Automatic updates are off. Change the payment and delivery status of each order here."}>
        <AutomationWatcher config={config}/>
      </AdminHeader>

      <div className="mt-8 rounded-well bg-white p-4 ring-1 ring-line sm:p-5">
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div role="tablist" aria-label="Filter by status" className="flex gap-1.5 overflow-x-auto">
            {tabs.map((t) => (
              <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition ${tab === t.id ? "bg-ink text-white" : "text-ink-muted hover:bg-mist hover:text-ink"}`}>
                {t.label}
                <span className={`tabular rounded-full px-1.5 text-xs ${tab === t.id ? "bg-white/20" : "bg-mist"}`}>{counts[t.id]}</span>
              </button>
            ))}
          </div>
          <label className="relative block w-full lg:w-80">
            <span className="sr-only">Search orders</span>
            <MdSearch size={20} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint"/>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search orders" title="Order number, customer, phone or city" className="input min-h-[44px] rounded-full pl-10"/>
          </label>
        </div>

        <div style={{ height: 640, width: "100%" }}>
          <DataGrid
            className="st-grid"
            rows={rows}
            columns={columns}
            rowHeight={76}
            columnHeaderHeight={46}
            initialState={{ pagination: { paginationModel: { page: 0, pageSize: 10 } } }}
            pageSizeOptions={[10, 25, 50]}
            disableRowSelectionOnClick
            disableColumnMenu
            localeText={{ noRowsLabel: query ? `No orders match "${query}"` : "No orders in this list" }}
          />
        </div>
      </div>
    </div>
  )
}

export default ManageOrderClient
