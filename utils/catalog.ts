// Small helpers that turn the product data we already store into things customers can scan quickly.

// Product descriptions are saved as: "<one line blurb>\n\nKey specifications\n• Label: value\n• ..."
export const productTagline = (description?: string | null) => {
  if (!description) return ""
  const first = description.split("\n").map((l) => l.trim()).find(Boolean) || ""
  return first.startsWith("•") ? "" : first
}

export type Spec = { label: string; value: string }

export const parseSpecs = (description?: string | null): { intro: string; specs: Spec[]; rest: string } => {
  const lines = (description || "").split("\n")
  const specs: Spec[] = []
  const other: string[] = []
  for (const raw of lines) {
    const line = raw.trim()
    if (line.startsWith("•")) {
      const text = line.replace(/^•\s*/, "")
      const i = text.indexOf(":")
      if (i > 0 && i < 40) specs.push({ label: text.slice(0, i).trim(), value: text.slice(i + 1).trim() })
      else specs.push({ label: "", value: text })
    } else if (line && line.toLowerCase() !== "key specifications") {
      other.push(line)
    }
  }
  return { intro: other[0] || "", specs, rest: other.slice(1).join("\n") }
}

// The newest generation in the catalogue gets a "New" badge.
const NEW_MODELS = ["iPhone 18", "iPhone Air", "(M5", "Series 11", "Ultra 3", "SE 3", "AirPods Pro 3", "AirPods 4"]
export const isNewArrival = (name?: string | null) => !!name && NEW_MODELS.some((k) => name.includes(k))

export const averageRating = (reviews?: { rating: number }[] | null) => {
  const list = reviews || []
  if (!list.length) return 0
  return list.reduce((acc, r) => acc + r.rating, 0) / list.length
}

// "2 Dec" style delivery estimate, skipping nothing fancy: 2–4 days inside Pakistan
export const deliveryWindow = (from = new Date()) => {
  const fmt = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })
  const a = new Date(from); a.setDate(a.getDate() + 2)
  const b = new Date(from); b.setDate(b.getDate() + 4)
  return `${fmt(a)} – ${fmt(b)}`
}
