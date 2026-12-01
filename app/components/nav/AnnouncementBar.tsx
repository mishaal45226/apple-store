// Scrolling strip like the reference site. Pauses on hover; stops completely for
// people who turned off animations (handled in globals.css).
const MESSAGES = [
  "Free delivery across Pakistan on every order",
  "Cash on delivery, EasyPaisa, JazzCash and cards accepted",
  "100% genuine Apple products, PTA approved",
  "Order confirmation sent to your email instantly",
  "Track every order live from My orders",
]

const AnnouncementBar = () => {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {MESSAGES.map((m) => (
        <li key={m} className="flex items-center whitespace-nowrap px-6">
          <span className="mr-6 inline-block h-1.5 w-1.5 rounded-full bg-volt-300" aria-hidden="true" />
          {m}
        </li>
      ))}
    </ul>
  )

  return (
    <div className="group overflow-hidden bg-ink text-[13px] font-semibold text-white/90">
      <div className="flex w-max animate-marquee py-2 group-hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}

export default AnnouncementBar
