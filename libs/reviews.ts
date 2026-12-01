import prisma from "@/libs/prismadb"

export type ReviewUser = { id: string; name: string | null; image: string | null }

// Adds the reviewer (name + picture only, never the password hash) to each review.
// If a reviewer's account was deleted, the review still works and shows "Customer".
export async function attachReviewUsers<T extends { userId: string }>(reviews: T[]) {
  const ids = Array.from(new Set(reviews.map((r) => r.userId)))
  const users = ids.length
    ? await prisma.user.findMany({
        where: { id: { in: ids } },
        select: { id: true, name: true, image: true },
      })
    : []
  const byId = new Map(users.map((u) => [u.id, u as ReviewUser]))

  return reviews.map((r) => ({
    ...r,
    user: (byId.get(r.userId) ?? { id: r.userId, name: null, image: null }) as ReviewUser,
  }))
}
