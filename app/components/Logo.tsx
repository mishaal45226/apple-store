import Link from "next/link"

interface LogoProps{
  light?: boolean
  compact?: boolean
}

// Wordmark: a rounded "chip" mark plus the name. Always links home (HCI: a reliable way back).
const Logo:React.FC<LogoProps> = ({light, compact}) => {
  return (
    <Link href="/" aria-label="SmartTech home" className="group flex shrink-0 items-center gap-2.5">
      <span className={`relative grid h-10 w-10 place-items-center rounded-[13px] ${light ? "bg-white text-ink" : "bg-ink text-white"} transition group-hover:rotate-[-6deg]`}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <rect x="5" y="5" width="14" height="14" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
          <rect x="9" y="9" width="6" height="6" rx="1.5" fill="#6b46ff" />
          <path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </span>
      {!compact && (
        <span className={`font-display text-[22px] font-bold leading-none tracking-[-0.03em] ${light ? "text-white" : "text-ink"}`}>
          SmartTech
        </span>
      )}
    </Link>
  )
}

export default Logo
