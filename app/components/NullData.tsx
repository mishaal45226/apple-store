import Link from "next/link";

interface NullDataProps{
    title : string;
    text?: string;
    actionHref?: string;
    actionLabel?: string;
}

// Empty / not-found state: says what happened and gives a clear way forward.
const Nulldata:React.FC<NullDataProps> = ({title, text, actionHref = "/", actionLabel = "Go to the shop"}) => {
  return (
    <div className="shell py-20">
      <div className="mx-auto max-w-xl rounded-panel bg-mist px-6 py-16 text-center">
        <p className="font-display text-3xl font-bold">{title}</p>
        {text && <p className="mt-3 text-ink-muted">{text}</p>}
        <Link href={actionHref} className="btn-dark mt-7">{actionLabel}</Link>
      </div>
    </div>
  )
}

export default Nulldata;
