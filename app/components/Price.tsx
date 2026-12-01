import { formatPrice } from "@/utils/formatPrice"

interface PriceProps {
  amount: number // in PKR
  className?: string
}

const Price: React.FC<PriceProps> = ({ amount, className }) => {
  return <span className={className}>{formatPrice(amount)}</span>
}

export default Price
