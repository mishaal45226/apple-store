import { NextResponse } from "next/server";
import prisma from "@/libs/prismadb";
import { getCurrentUser } from "@/actions/getCurrentUser";

const OBJECT_ID = /^[a-f0-9]{24}$/i;

function readReview(body: any) {
  const rating = Number(body?.rating);
  const comment = String(body?.comment || "").trim();
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: "Please choose a rating from 1 to 5 stars" } as const;
  }
  if (comment.length < 1 || comment.length > 500) {
    return { error: "Please write a short comment (up to 500 characters)" } as const;
  }
  return { rating, comment } as const;
}

// Create your review: one per customer per product, after an order containing it was delivered.
export async function POST(request: Request) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Please log in first" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const productId = String(body?.productId || "");
    if (!OBJECT_ID.test(productId)) {
      return NextResponse.json({ error: "Invalid product" }, { status: 400 });
    }
    const parsed = readReview(body);
    if ("error" in parsed) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } });
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const delivered = await prisma.order.findFirst({
      where: { userId: currentUser.id, deliveryStatus: "delivered", products: { some: { id: productId } } },
      select: { id: true },
    });
    if (!delivered) {
      return NextResponse.json(
        { error: "You can review this product after your order has been delivered" },
        { status: 403 }
      );
    }

    const already = await prisma.review.findFirst({
      where: { userId: currentUser.id, productId },
      select: { id: true },
    });
    if (already) {
      return NextResponse.json(
        { error: "You have already reviewed this product. You can edit your review instead." },
        { status: 409 }
      );
    }

    // the reviewer is always the logged-in user - never a value sent by the browser
    const review = await prisma.review.create({
      data: { comment: parsed.comment, rating: parsed.rating, productId, userId: currentUser.id },
    });
    return NextResponse.json(review);
  } catch (e: any) {
    console.error("rating create error:", e?.message || e);
    return NextResponse.json({ error: "Could not save your review" }, { status: 500 });
  }
}

// Edit your own review.
export async function PUT(request: Request) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Please log in first" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const reviewId = String(body?.reviewId || "");
    if (!OBJECT_ID.test(reviewId)) {
      return NextResponse.json({ error: "Invalid review" }, { status: 400 });
    }
    const parsed = readReview(body);
    if ("error" in parsed) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const existing = await prisma.review.findUnique({ where: { id: reviewId } });
    // you can only edit your own review
    if (!existing || existing.userId !== currentUser.id) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 });
    }

    const review = await prisma.review.update({
      where: { id: reviewId },
      data: { rating: parsed.rating, comment: parsed.comment, updatedDate: new Date() },
    });
    return NextResponse.json(review);
  } catch (e: any) {
    console.error("rating update error:", e?.message || e);
    return NextResponse.json({ error: "Could not update your review" }, { status: 500 });
  }
}
