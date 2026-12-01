import Link from "next/link";
import moment from "moment";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/actions/getCurrentUser";
import getOrdersByUserId from "@/actions/getOrderByUserId";
import Container from "../components/Container";
import { formatPrice } from "@/utils/formatPrice";

const Account = async () => {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login?next=/account");
  }

  const firstName = currentUser.name?.split(" ")[0] || null;
  const orders = await getOrdersByUserId(currentUser.id);
  const recent = orders.slice(0, 5);
  const totalSpent = orders
    .filter((o) => o.status === "complete")
    .reduce((acc, o) => acc + o.amount / 100, 0);

  return (
    <div className="pt-8">
      <Container>
        <div className="max-w-[900px] mx-auto">
          <div className="rounded-2xl bg-gradient-to-r from-violet-600 to-purple-900 text-white p-6 md:p-8 shadow-md">
            <h1 className="text-2xl md:text-3xl font-bold">
              {firstName ? `Welcome, ${firstName}!` : "Welcome!"}
            </h1>
            <p className="mt-1 text-violet-100">Glad to see you. Here is a quick look at your account.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
            <div className="border rounded-md p-4 bg-white">
              <div className="text-sm text-slate-500">Name</div>
              <div className="font-semibold">{currentUser.name || "-"}</div>
              <div className="text-sm text-slate-500 mt-3">Email</div>
              <div className="font-semibold break-all">{currentUser.email}</div>
              <div className="text-sm text-slate-500 mt-3">Account type</div>
              <div className="font-semibold">
                {currentUser.role === "ADMIN" ? "Administrator" : "Customer"}
              </div>
            </div>
            <div className="border rounded-md p-4 bg-white text-center">
              <div className="text-sm text-slate-500">Total Orders</div>
              <div className="text-3xl font-bold text-purple-800 mt-2">{orders.length}</div>
            </div>
            <div className="border rounded-md p-4 bg-white text-center">
              <div className="text-sm text-slate-500">Total Paid</div>
              <div className="text-3xl font-bold text-purple-800 mt-2">{formatPrice(totalSpent)}</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 mt-6 text-sm">
            <Link href="/" className="underline text-purple-800">Continue Shopping</Link>
            <Link href="/cart" className="underline text-purple-800">My Cart</Link>
            <Link href="/orders" className="underline text-purple-800">All My Orders</Link>
            {currentUser.role === "ADMIN" && (
              <Link href="/admin" className="underline text-purple-800">Admin Dashboard</Link>
            )}
          </div>

          <div className="mt-8">
            <h2 className="font-semibold text-lg mb-2">Recent Orders</h2>
            {recent.length === 0 ? (
              <p className="text-slate-500">You have no orders yet.</p>
            ) : (
              <div className="border rounded-md bg-white divide-y">
                {recent.map((order) => (
                  <Link
                    key={order.id}
                    href={`/order/${order.id}`}
                    className="flex justify-between items-center p-3 hover:bg-slate-50 text-sm"
                  >
                    <span className="text-slate-600">{moment(order.createDate).fromNow()}</span>
                    <span className="font-semibold">{formatPrice(order.amount / 100)}</span>
                    <span className="capitalize">{order.deliveryStatus}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
};

export default Account;
