import { formatMoney } from "./currency"

// All product prices and order totals are in Pakistani Rupees (PKR).
export const formatPrice = (amount: number) => formatMoney(amount)
