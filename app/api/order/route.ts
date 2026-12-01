import prisma from "@/libs/prismadb";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/actions/getCurrentUser";

const PAYMENT_STATUSES = ["pending", "complete"];
const DELIVERY_STATUSES = ["pending", "dispatched", "delivered"];

// Admin only: change an order's payment status and/or delivery status.
// Customers see the change the next time they open "My Orders".
export async function PUT(request: Request) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json({ error: "Please log in" }, { status: 401 });
  }
  if (currentUser.role !== "ADMIN") {
    return NextResponse.json({ error: "Admins only" }, { status: 403 });
  }

  try {
    const { id, status, deliveryStatus, autoStatus } = await request.json();

    if (typeof id !== "string" || !/^[a-f0-9]{24}$/i.test(id)) {
      return NextResponse.json({ error: "Invalid order" }, { status: 400 });
    }

    const data: any = {};
    if (status !== undefined) {
      if (!PAYMENT_STATUSES.includes(status)) {
        return NextResponse.json({ error: "Invalid payment status" }, { status: 400 });
      }
      data.status = status;
    }
    if (deliveryStatus !== undefined) {
      if (!DELIVERY_STATUSES.includes(deliveryStatus)) {
        return NextResponse.json({ error: "Invalid delivery status" }, { status: 400 });
      }
      data.deliveryStatus = deliveryStatus;
    }
    if (autoStatus !== undefined) {
      if (typeof autoStatus !== "boolean") {
        return NextResponse.json({ error: "Invalid automation setting" }, { status: 400 });
      }
      data.autoStatus = autoStatus;
    }
    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
    }

    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // cash on delivery is paid when the parcel is delivered (unless you set the payment yourself)
    if (data.deliveryStatus === "delivered" && existing.paymentMethod === "cod" && data.status === undefined) {
      data.status = "complete";
    }

    // keep the tracking timeline correct when the admin changes a status by hand
    const now = new Date();
    if (data.status === "complete" && existing.status !== "complete") data.paidAt = now;
    if (data.status === "pending") data.paidAt = null;
    if (data.deliveryStatus && data.deliveryStatus !== existing.deliveryStatus) {
      if (data.deliveryStatus === "pending") { data.dispatchedAt = null; data.deliveredAt = null; }
      if (data.deliveryStatus === "dispatched") { data.dispatchedAt = now; data.deliveredAt = null; }
      if (data.deliveryStatus === "delivered") { data.deliveredAt = now; if (!existing.dispatchedAt) data.dispatchedAt = now; }
    }

    const order = await prisma.order.update({ where: { id }, data });
    return NextResponse.json(order);
  } catch (e: any) {
    console.error("order update error:", e?.message || e);
    return NextResponse.json({ error: "Could not update the order" }, { status: 500 });
  }
}
