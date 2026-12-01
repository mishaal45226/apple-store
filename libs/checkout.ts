import prisma from "@/libs/prismadb"
import { allCountries } from "country-region-data"
import { isValidContactPhone } from "@/utils/payments"

export class CheckoutError extends Error {
  status: number
  constructor(message: string, status = 400) {
    super(message)
    this.status = status
  }
}

const OBJECT_ID = /^[a-f0-9]{24}$/i

// Prices ALWAYS come from the database - never from the browser.
export async function buildItems(raw: any) {
  if (!Array.isArray(raw) || raw.length === 0) throw new CheckoutError("Your cart is empty")
  if (raw.length > 50) throw new CheckoutError("Too many items in the cart")

  const ids = raw.map((i: any) => String(i?.id || ""))
  if (ids.some((id: string) => !OBJECT_ID.test(id))) {
    throw new CheckoutError("An item in your cart is not valid. Please remove it and try again.")
  }

  const products = await prisma.product.findMany({ where: { id: { in: ids } } })
  const byId = new Map(products.map((p) => [p.id, p]))

  const items = raw.map((r: any) => {
    const p = byId.get(String(r.id))
    if (!p) throw new CheckoutError("An item in your cart is no longer available. Please remove it and try again.")
    if (!p.inStock) throw new CheckoutError(`${p.name} is out of stock`)

    const qty = Math.floor(Number(r.quantity))
    if (!Number.isFinite(qty) || qty < 1 || qty > 99) throw new CheckoutError("Invalid quantity")

    const img = p.images.find((i) => i.color === r.color) || p.images[0] || { color: "", colorCode: "", image: "" }
    return {
      id: p.id,
      name: p.name,
      description: p.description,
      category: p.category,
      brand: p.brand,
      selectedImg: { color: img.color, colorCode: img.colorCode, image: img.image },
      quantity: qty,
      price: p.price,
    }
  })

  const totalPkr = Math.round(items.reduce((acc: number, i: any) => acc + i.price * i.quantity, 0) * 100) / 100
  return { items, totalPkr }
}

export function parseDelivery(body: any) {
  const contactName = String(body?.contact?.name || "").trim()
  const contactPhone = String(body?.contact?.phone || "").trim()
  if (contactName.length < 2 || contactName.length > 80) throw new CheckoutError("Please enter your full name")
  if (!isValidContactPhone(contactPhone)) throw new CheckoutError("Please enter a valid phone number")

  const a = body?.address || {}
  const country = allCountries.find((c) => c[1] === a.countryCode)
  if (!country) throw new CheckoutError("Please choose a valid country")

  const regions = country[2]
  const state = String(a.state || "").trim()
  if (!state || (regions.length > 0 && !regions.some((r) => r[0] === state))) {
    throw new CheckoutError("Please choose a valid region")
  }

  const city = String(a.city || "").trim()
  const line1 = String(a.line1 || "").trim()
  const line2 = String(a.line2 || "").trim()
  const postal_code = String(a.postal_code || "").trim()
  if (!city || city.length > 80) throw new CheckoutError("Please enter your city")
  if (!line1 || line1.length > 200) throw new CheckoutError("Please enter address line 1")
  if (line2.length > 200 || postal_code.length > 20) throw new CheckoutError("Address is too long")

  return {
    contactName,
    contactPhone,
    countryCode: country[1] as string,
    address: {
      city,
      country: country[0] as string,
      line1,
      line2: line2 || undefined,
      postal_code,
      state,
    },
  }
}
