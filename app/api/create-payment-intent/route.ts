import { NextResponse } from "next/server"

// Replaced by /api/checkout, which calculates prices on the server.
export async function POST() {
  return NextResponse.json({ error: "This endpoint was replaced by /api/checkout" }, { status: 410 })
}
