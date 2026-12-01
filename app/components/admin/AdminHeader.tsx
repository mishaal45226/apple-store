// Page title row used on every admin page, with an optional area for actions on the right.
const AdminHeader = ({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) => (
  <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
    <div>
      <h1 className="font-display text-[34px] font-bold leading-tight tracking-tight">{title}</h1>
      {text && <p className="mt-1 max-w-2xl text-ink-muted">{text}</p>}
    </div>
    {children && <div className="flex shrink-0 flex-wrap items-center gap-2 md:justify-end">{children}</div>}
  </div>
)

export default AdminHeader
