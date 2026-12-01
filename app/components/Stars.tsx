import { FaStar } from "react-icons/fa"

interface StarsProps {
  value: number   // 0 to 5, decimals allowed (e.g. 4.3)
  size?: number   // star size in pixels
  className?: string
}

// Read-only star rating. Fractions are drawn by clipping a row of gold stars.
const Stars: React.FC<StarsProps> = ({ value, size = 18, className }) => {
  const v = Number.isFinite(value) ? Math.max(0, Math.min(5, value)) : 0
  const percent = Math.round((v / 5) * 1000) / 10

  return (
    <span
      className={`relative inline-flex align-middle ${className || ""}`}
      role="img"
      aria-label={`${v.toFixed(1)} out of 5 stars`}
    >
      <span className="inline-flex text-slate-300">
        {[0, 1, 2, 3, 4].map((i) => (
          <FaStar key={i} size={size} className="shrink-0" />
        ))}
      </span>
      <span className="absolute left-0 top-0 inline-flex overflow-hidden text-yellow-400" style={{ width: `${percent}%` }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <FaStar key={i} size={size} className="shrink-0" />
        ))}
      </span>
    </span>
  )
}

export default Stars
