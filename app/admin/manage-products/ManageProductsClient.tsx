"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Product } from "@prisma/client"
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import axios from "axios"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import { deleteObject, getStorage, ref } from "firebase/storage"
import { MdAdd, MdDeleteOutline, MdOutlineVisibility, MdSearch } from "react-icons/md"
import firebaseApp from "@/libs/firebase"
import { formatPrice } from "@/utils/formatPrice"
import { Categories, categoryName } from "@/utils/Categories"
import { averageRating } from "@/utils/catalog"
import AdminHeader from "@/app/components/admin/AdminHeader"
import ConfirmDialog from "@/app/components/admin/ConfirmDialog"
import Stars from "@/app/components/Stars"

interface ManageProductsClientProps{
  products: Product[]
}

const ManageProductsClient:React.FC<ManageProductsClientProps> = ({products}) => {
  const router = useRouter();
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("All")
  const [toDelete, setToDelete] = useState<any | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (products as any[]).filter((p) =>
      (category === "All" || p.category === category) && (!q || p.name.toLowerCase().includes(q)))
  }, [products, query, category])

  const rows = visible.map((p: any) => ({ id: p.id, product: p, price: p.price, name: p.name, rating: averageRating(p.reviews) }))

  const toggleStock = async (p: any) => {
    setBusyId(p.id)
    try {
      await axios.put('/api/product', { id: p.id, inStock: !p.inStock })
      toast.success(p.inStock ? `${p.name} marked as sold out` : `${p.name} is back in stock`)
      router.refresh();
    } catch {
      toast.error("The stock status couldn't be changed. Try again.")
    }
    setBusyId(null)
  }

  const confirmDelete = async () => {
    if (!toDelete) return
    setBusyId(toDelete.id)
    try {
      // images uploaded to Firebase are removed too; local /images files are kept
      try {
        const storage = getStorage(firebaseApp)
        for (const item of toDelete.images || []) {
          const src = String(item.image || "")
          if (src.startsWith("http") && src.includes("firebasestorage")) await deleteObject(ref(storage, src))
        }
      } catch (e) { console.log("Deleting image error", e) }
      await axios.delete(`/api/product/${toDelete.id}`)
      toast.success(`${toDelete.name} deleted`)
      setToDelete(null)
      router.refresh();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "The product couldn't be deleted. Try again.")
    }
    setBusyId(null)
  }

  const columns:GridColDef[] = [
    {
      field: 'name', headerName: 'Product', flex: 1, minWidth: 260,
      renderCell: ({ row }) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-mist">
            <Image src={row.product.images?.[0]?.image || "/placeholder.svg"} alt="" fill sizes="48px" className="photo-blend object-contain p-1"/>
          </div>
          <div className="min-w-0 leading-tight">
            <div className="truncate font-bold">{row.product.name}</div>
            <div className="text-xs text-ink-muted">{categoryName(row.product.category)}, {row.product.images?.length || 0} {row.product.images?.length === 1 ? "colour" : "colours"}</div>
          </div>
        </div>
      ),
    },
    { field: 'price', headerName: 'Price', width: 130, renderCell: ({ row }) => <span className="tabular font-bold">{formatPrice(row.product.price)}</span> },
    {
      field: 'rating', headerName: 'Rating', width: 150,
      renderCell: ({ row }) => row.product.reviews?.length
        ? <span className="flex items-center gap-1.5"><Stars value={row.rating} size={13}/><span className="text-xs text-ink-muted">{row.rating.toFixed(1)} ({row.product.reviews.length})</span></span>
        : <span className="text-xs text-ink-faint">No reviews</span>,
    },
    {
      field: 'inStock', headerName: 'In stock', width: 140, sortable: false,
      renderCell: ({ row }) => (
        <button type="button" role="switch" aria-checked={row.product.inStock} aria-label={`${row.product.name} in stock`} disabled={busyId === row.id}
          onClick={() => toggleStock(row.product)} className="flex items-center gap-2 text-[13px] font-bold disabled:opacity-50">
          <span className={`relative h-6 w-11 rounded-full transition ${row.product.inStock ? "bg-ok" : "bg-mist-deep"}`}>
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${row.product.inStock ? "left-[22px]" : "left-0.5"}`}/>
          </span>
          <span className={row.product.inStock ? "text-ok" : "text-ink-muted"}>{row.product.inStock ? "Yes" : "Sold out"}</span>
        </button>
      ),
    },
    {
      field: 'actions', headerName: '', width: 110, sortable: false,
      renderCell: ({ row }) => (
        <div className="flex gap-1">
          <Link href={`/product/${row.id}`} aria-label={`View ${row.product.name}`} title="View in shop" className="grid h-9 w-9 place-items-center rounded-full text-ink-muted hover:bg-mist hover:text-ink"><MdOutlineVisibility size={19}/></Link>
          <button type="button" onClick={() => setToDelete(row.product)} aria-label={`Delete ${row.product.name}`} title="Delete" className="grid h-9 w-9 place-items-center rounded-full text-ink-muted hover:bg-bad-soft hover:text-bad"><MdDeleteOutline size={20}/></button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <AdminHeader title="Products" text={`${products.length} products in the shop. Switch stock on or off, or open a product to see it as customers do.`}>
        <Link href="/admin/add-products" className="btn-primary"><MdAdd size={20}/> Add product</Link>
      </AdminHeader>

      <div className="mt-8 rounded-well bg-white p-4 ring-1 ring-line sm:p-5">
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex gap-1.5 overflow-x-auto" role="tablist" aria-label="Filter by category">
            {Categories.map((c) => (
              <button key={c.label} role="tab" aria-selected={category === c.label} onClick={() => setCategory(c.label)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition ${category === c.label ? "bg-ink text-white" : "text-ink-muted hover:bg-mist hover:text-ink"}`}>
                {c.label === "All" ? "All" : c.name}
              </button>
            ))}
          </div>
          <label className="relative block w-full lg:w-72">
            <span className="sr-only">Search products</span>
            <MdSearch size={20} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint"/>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name" className="input min-h-[44px] rounded-full pl-10"/>
          </label>
        </div>
        <div style={{ height: 640, width: "100%" }}>
          <DataGrid
            className="st-grid"
            rows={rows}
            columns={columns}
            rowHeight={72}
            columnHeaderHeight={46}
            initialState={{ pagination: { paginationModel: { page: 0, pageSize: 10 } } }}
            pageSizeOptions={[10, 25, 50]}
            disableRowSelectionOnClick
            disableColumnMenu
            localeText={{ noRowsLabel: "No products match. Clear the search or pick another category." }}
          />
        </div>
      </div>

      <ConfirmDialog
        open={!!toDelete}
        title={`Delete ${toDelete?.name || "product"}?`}
        text="It will be removed from the shop along with its reviews. Past orders keep their copy of the product. This can't be undone."
        confirmLabel="Delete product"
        busy={!!toDelete && busyId === toDelete.id}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}

export default ManageProductsClient
