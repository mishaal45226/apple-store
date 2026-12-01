import Link from "next/link"
import { FaMicrochip } from "react-icons/fa"

interface LogoProps{
  light?: boolean
}

const Logo:React.FC<LogoProps> = ({light}) => {
  return (
    <Link href="/" aria-label="SmartTech home" className="group flex items-center gap-2">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-800 text-white shadow-md transition group-hover:scale-105">
        <FaMicrochip size={20} />
      </span>
      <span className="text-2xl font-bold tracking-tight leading-none">
        <span className={light ? "text-white" : "text-slate-800"}>Smart</span>
        <span className="bg-gradient-to-r from-violet-500 to-fuchsia-500 bg-clip-text text-transparent">Tech</span>
      </span>
    </Link>
  )
}

export default Logo
