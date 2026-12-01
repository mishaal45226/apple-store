// The shop works in Pakistani Rupees (PKR) only.
export const formatMoney = (amount: number) => {
  const n = Number.isFinite(amount) ? amount : 0
  return `Rs ${n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
}
