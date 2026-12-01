// Runs once when the Next.js server starts. Starts the background job that moves orders
// from Processing -> Dispatched -> Delivered on their own (see libs/orderAutomation.ts).
// The `if` must wrap the import so the Node-only code is left out of the edge build.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startOrderAutomation } = await import("./libs/orderAutomationJob")
    startOrderAutomation()
  }
}
