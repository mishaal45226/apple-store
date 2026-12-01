import Link from "next/link";
import Image from "next/image";
import moment from "moment";
import { redirect } from "next/navigation";
import { MdOutlineDashboard, MdOutlineLocalShipping, MdOutlineShoppingBag, MdOutlineStorefront } from "react-icons/md";
import { getCurrentUser } from "@/actions/getCurrentUser";
import getOrdersByUserId from "@/actions/getOrderByUserId";
import Container from "../components/Container";
import { formatPrice } from "@/utils/formatPrice";
import { DeliveryBadge } from "../components/orders/StatusBadges";

export const dynamic = "force-dynamic";

const Account = async () => {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/login?next=/account");
  }

  const firstName = currentUser.name?.split(" ")[0] || null;
  const orders = await getOrdersByUserId(currentUser.id);
  const recent = orders.slice(0, 4);
  const onTheWay = orders.filter((o) => o.deliveryStatus !== "delivered").length
  const totalSpent = orders.filter((o) => o.status === "complete").reduce((acc, o) => acc + o.amount / 100, 0);

  const actions = [
    { href: "/orders", icon: MdOutlineLocalShipping, title: "Track orders", text: onTheWay ? `${onTheWay} on the way` : "See past orders" },
    { href: "/cart", icon: MdOutlineShoppingBag, title: "My cart", text: "Pick up where you left off" },
    { href: "/", icon: MdOutlineStorefront, title: "Shop", text: "New iPhone, Mac and Watch" },
    ...(currentUser.role === "ADMIN" ? [{ href: "/admin", icon: MdOutlineDashboard, title: "Admin dashboard", text: "Orders, products, sales" }] : []),
  ]

  return (
    <div className="pb-16 pt-8">
      <Container>
        <div className="mx-auto max-w-[1000px]">
          <div className="flex flex-col gap-6 rounded-panel bg-ink p-7 text-white md:flex-row md:items-center md:justify-between md:p-10">
            <div className="flex items-center gap-5">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-volt font-display text-2xl font-bold">
                {(currentUser.name || "?").split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("")}
              </span>
              <div>
                <h1 className="font-display text-3xl font-bold md:text-4xl">{firstName ? `Hi, ${firstName}` : "Your account"}</h1>
                <p className="mt-1 text-white/65">{currentUser.email}{currentUser.role === "ADMIN" ? ", administrator" : ""}</p>
              </div>
            </div>
            <dl className="grid grid-cols-3 gap-6 md:gap-10">
              <div><dt className="text-xs font-semibold text-white/55">Orders</dt><dd className="tabular mt-1 font-display text-3xl font-bold">{orders.length}</dd></div>
              <div><dt className="text-xs font-semibold text-white/55">On the way</dt><dd className="tabular mt-1 font-display text-3xl font-bold">{onTheWay}</dd></div>
              <div><dt className="text-xs font-semibold text-white/55">Total paid</dt><dd className="tabular mt-2 whitespace-nowrap text-lg font-extrabold">{formatPrice(totalSpent)}</dd></div>
            </dl>
          </div>

          <ul className={`mt-6 grid grid-cols-2 gap-3 ${actions.length === 4 ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
            {actions.map(({ href, icon: Icon, title, text }) => (
              <li key={href}>
                <Link href={href} className="flex h-full flex-col gap-3 rounded-well border border-line p-5 transition hover:border-ink/30 hover:bg-mist">
                  <Icon size={24} className="text-volt" aria-hidden="true"/>
                  <span><span className="block font-bold">{title}</span><span className="text-sm text-ink-muted">{text}</span></span>
                </Link>
              </li>
            ))}
          </ul>

          <section aria-labelledby="recent-heading" className="mt-10">
            <div className="mb-4 flex items-end justify-between">
              <h2 id="recent-heading" className="font-display text-2xl font-bold">Recent orders</h2>
              {orders.length > 0 && <Link href="/orders" className="link text-sm">See all</Link>}
            </div>
            {recent.length === 0 ? (
              <div className="rounded-well bg-mist p-8 text-center">
                <p className="font-bold">You haven&apos;t ordered anything yet</p>
                <Link href="/" className="btn-dark btn-sm mt-4">Browse the shop</Link>
              </div>
            ) : (
              <ul className="divide-y divide-line rounded-well border border-line">
                {recent.map((order) => {
                  const first = order.products?.[0]
                  return (
                    <li key={order.id}>
                      <Link href={`/order/${order.id}`} className="flex items-center gap-4 p-4 transition hover:bg-mist">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-field bg-mist">
                          <Image src={first?.selectedImg?.image || "/placeholder.svg"} alt="" fill sizes="56px" className="photo-blend object-contain p-1.5"/>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold">{first?.name}{(order.products?.length || 0) > 1 ? ` and ${order.products.length - 1} more` : ""}</p>
                          <p className="text-sm text-ink-muted">#{order.id.slice(-8).toUpperCase()}, {moment(order.createDate).fromNow()}</p>
                        </div>
                        <span className="tabular hidden font-extrabold sm:block">{formatPrice(order.amount / 100)}</span>
                        <DeliveryBadge status={order.deliveryStatus}/>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>
      </Container>
    </div>
  );
};

export default Account;
