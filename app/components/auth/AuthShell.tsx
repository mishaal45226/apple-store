import Image from "next/image"
import { MdCheck } from "react-icons/md"

// Two-column layout for log in / sign up: the form on one side, a real product photo
// and the reasons to have an account on the other (hidden on small screens).
const AuthShell = ({ children, title, text }: { children: React.ReactNode; title: string; text: string }) => (
  <div className="shell py-8 md:py-12">
    <div className="grid overflow-hidden rounded-panel border border-line lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between bg-[#e1edf8] p-10 lg:flex">
        <div>
          <h2 className="max-w-sm font-display text-4xl font-bold leading-[1.05] text-[#1d4569]">Shop genuine Apple, delivered to your door.</h2>
          <ul className="mt-6 space-y-2.5 text-[15px] font-semibold text-[#1d4569]">
            {["Track every order live", "Email confirmation for each order", "Review products you bought"].map((t) => (
              <li key={t} className="flex items-center gap-2.5"><span className="grid h-6 w-6 place-items-center rounded-full bg-white/70"><MdCheck size={15}/></span>{t}</li>
            ))}
          </ul>
        </div>
        <div className="relative mx-auto mt-8 h-[300px] w-full" style={{ backgroundColor: "#e1edf8" }}>
          <Image src="/images/iphone-air--sky-blue.jpg" alt="iPhone Air in Sky Blue" fill sizes="40vw" className="photo-blend object-contain"/>
        </div>
      </div>
      <div className="flex items-center justify-center bg-white px-5 py-10 sm:px-10">
        <div className="w-full max-w-[420px]">
          <h1 className="font-display text-4xl font-bold">{title}</h1>
          <p className="mt-2 text-ink-muted">{text}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  </div>
)

export default AuthShell
