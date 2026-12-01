"use client"

import { useState } from "react"
import { Order, User } from "@prisma/client"
import { DataGrid, GridColDef } from "@mui/x-data-grid"
import axios from "axios"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import moment from "moment"
import { MdRemoveRedEye } from "react-icons/md"
import Heading from "@/app/components/Heading"
import ActionBtn from "@/app/components/ActionBtn"
import { formatPrice } from "@/utils/formatPrice"
import { paymentLabel } from "@/utils/payments"

type ExtendedOrder = Order & {
  user: Pick<User, "id" | "name" | "email">
}

interface ManageOrderClientProps {
  orders: ExtendedOrder[]
}

const PAYMENT_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "complete", label: "Paid" },
]

const DELIVERY_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
]

type Filter = "all" | "unpaid" | "undelivered"

const paymentColor = (value: string) =>
  value === "complete" ? "bg-green-100 text-green-800 border-green-300" : "bg-amber-100 text-amber-800 border-amber-300"

const deliveryColor = (value?: string | null) =>
  value === "delivered"
    ? "bg-green-100 text-green-800 border-green-300"
    : value === "dispatched"
    ? "bg-pink-100 text-pink-800 border-pink-300"
    : "bg-slate-100 text-slate-700 border-slate-300"

const ManageOrderClient: React.FC<ManageOrderClientProps> = ({ orders }) => {
  const router = useRouter()
  const [savingId, setSavingId] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>("all")

  const updateOrder = async (id: string, patch: { status?: string; deliveryStatus?: string }, message: string) => {
    setSavingId(id)
    try {
      await axios.put("/api/order", { id, ...patch })
      toast.success(message)
      router.refresh()
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Could not update the order")
    }
    setSavingId(null)
  }

  const visible = (orders || []).filter((o) =>
    filter === "unpaid" ? o.status !== "complete" : filter === "undelivered" ? o.deliveryStatus !== "delivered" : true
  )

  const rows = visible.map((order) => ({
    id: order.id,
    orderNo: "#" + order.id.slice(-8).toUpperCase(),
    customer: order.user?.name || order.user?.email || "-",
    phone: order.contactPhone || "-",
    city: order.address?.city || "-",
    amount: formatPrice(order.amount / 100),
    method: paymentLabel(order.paymentMethod),
    status: order.status,
    deliveryStatus: order.deliveryStatus || "pending",
    date: moment(order.createDate).format("DD MMM YYYY"),
  }))

  const columns: GridColDef[] = [
    { field: "orderNo", headerName: "Order", width: 110 },
    { field: "customer", headerName: "Customer", width: 150 },
    { field: "phone", headerName: "Phone", width: 130 },
    { field: "city", headerName: "City", width: 110 },
    {
      field: "amount",
      headerName: "Amount (PKR)",
      width: 120,
      renderCell: (params) => <div className="font-bold text-purple-900">{params.row.amount}</div>,
    },
    { field: "method", headerName: "Payment Method", width: 150 },
    {
      field: "status",
      headerName: "Payment Status",
      width: 150,
      sortable: false,
      renderCell: (params) => (
        <select
          aria-label="Payment status"
          value={params.row.status}
          disabled={savingId === params.row.id}
          onKeyDown={(e) => e.stopPropagation()}
          onChange={(e) =>
            updateOrder(
              params.row.id,
              { status: e.target.value },
              e.target.value === "complete" ? "Marked as paid" : "Marked as payment pending"
            )
          }
          className={`w-full rounded-md border px-2 py-1 text-sm font-medium cursor-pointer ${paymentColor(params.row.status)}`}
        >
          {PAYMENT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      ),
    },
    {
      field: "deliveryStatus",
      headerName: "Delivery Status",
      width: 160,
      sortable: false,
      renderCell: (params) => (
        <select
          aria-label="Delivery status"
          value={params.row.deliveryStatus}
          disabled={savingId === params.row.id}
          onKeyDown={(e) => e.stopPropagation()}
          onChange={(e) =>
            updateOrder(params.row.id, { deliveryStatus: e.target.value }, `Delivery status: ${e.target.value}`)
          }
          className={`w-full rounded-md border px-2 py-1 text-sm font-medium cursor-pointer ${deliveryColor(params.row.deliveryStatus)}`}
        >
          {DELIVERY_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      ),
    },
    { field: "date", headerName: "Date", width: 120 },
    {
      field: "actions",
      headerName: "View",
      width: 80,
      sortable: false,
      renderCell: (params) => <ActionBtn icon={MdRemoveRedEye} onClick={() => router.push(`/order/${params.row.id}`)} />,
    },
  ]

  return (
    <div className="max-w-[1250px] m-auto text-xl">
      <div className="mb-4 mt-8 text-purple-800">
        <Heading title="Manage Orders" center />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-3 text-sm">
        <div className="flex items-center gap-2">
          <label htmlFor="order-filter" className="font-medium">Show:</label>
          <select
            id="order-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value as Filter)}
            className="border border-slate-300 rounded-md px-2 py-1 bg-white"
          >
            <option value="all">All orders</option>
            <option value="unpaid">Not paid yet</option>
            <option value="undelivered">Not delivered yet</option>
          </select>
        </div>
        <p className="text-slate-500">
          Change the payment or delivery status here. Customers see the update in My Orders.
          Cash on Delivery orders become Paid automatically when you set them to Delivered.
        </p>
      </div>

      <div style={{ height: 620, width: "100%" }}>
        <DataGrid
          rows={rows}
          columns={columns}
          initialState={{ pagination: { paginationModel: { page: 0, pageSize: 10 } } }}
          pageSizeOptions={[10, 25]}
          disableRowSelectionOnClick
        />
      </div>
    </div>
  )
}

export default ManageOrderClient
