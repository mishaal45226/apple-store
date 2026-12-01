# SmartTech – Apple store (HCI project)

An e-commerce site for genuine Apple products in Pakistan, built with Next.js 14, Prisma + MongoDB,
NextAuth and Tailwind CSS. The interface was redesigned around HCI principles; see
[`HCI_DESIGN_NOTES.md`](./HCI_DESIGN_NOTES.md) for every change and the principle behind it.

## Run it

```bash
npm install          # also runs "prisma generate" (needed because the Order model got new fields)
npm run dev          # http://localhost:3000
```

First time with an empty database:

```bash
npx prisma db push
npm run seed         # adds the 23 Apple products with the photos in public/images
```

To make yourself an admin, set `role: "ADMIN"` on your user in MongoDB (Atlas > Browse Collections > User).

## What's new

### 1. Redesigned shop and admin
- Shop: announcement bar, search with clear button, category bar, product-colour hero carousel,
  category tiles, trust strip, product cards with quick "Add", sort/filter, FAQ, new footer.
- Product page: breadcrumb, colour thumbnails, named colour swatches, quantity stepper, Add to cart + Buy now,
  delivery info, specifications table, rating breakdown, related products.
- Cart with Undo, checkout with inline field errors, order page with a live delivery tracker,
  My orders with tabs, account dashboard, split-screen log in / sign up with show-password.
- Admin: sidebar layout, KPI cards, sales and status charts, latest orders, best sellers,
  orders table with tabs/search/live countdowns, products table with photos, stock switch and
  delete confirmation, and an add-product form with a live shop preview.
- Visitors can now browse products and fill the cart without an account; log in is asked for at checkout.

### 2. Order confirmation email (Gmail)
When an order is placed, the customer gets an HTML email with the order number, items (with photos),
total, payment, address and a "Track your order" button.

- Cash on delivery: sent when the order is placed.
- Card / EasyPaisa / JazzCash: sent when the payment is confirmed.
- Sent once per order; a mail problem never blocks the order.

**Setup** (in `.env`):

```
GMAIL_USER=yourstore@gmail.com
GMAIL_APP_PASSWORD=abcdefghijklmnop
```

The App password is not your normal Gmail password. Turn on 2-Step Verification on the Google account,
then go to <https://myaccount.google.com/apppasswords>, create one, and paste the 16 characters.
Restart `npm run dev` after editing `.env`.

Without these settings nothing is sent; in development the email is saved to `.email-previews/order-XXXX.html`
so you can open it in a browser. (Any other SMTP provider works too: set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`.)

Code: `libs/email.ts`, called from `app/api/checkout/route.ts` and `app/api/checkout/confirm/route.ts`.

### 3. Automatic order status
Orders move on their own:

```
Processing --(ORDER_AUTO_DISPATCH_MINUTES after it is paid, or placed for COD)--> Dispatched
Dispatched --(ORDER_AUTO_DELIVER_MINUTES after dispatch)--------------------------> Delivered
```

- Cash on delivery orders are marked **Paid** when they are delivered.
- Unpaid card/wallet orders wait for payment.
- The admin can still change any status by hand, and can pause automation for one order with the switch
  in Admin > Orders.
- Each step records its time (`dispatchedAt`, `deliveredAt`), shown in the customer's tracker.

Defaults are 2 and 3 minutes so you can demonstrate it live. For a real shop use something like
`ORDER_AUTO_DISPATCH_MINUTES=1440` and `ORDER_AUTO_DELIVER_MINUTES=2880`. Set `ORDER_AUTOMATION=off` to disable.

How it runs:
- a background job started in `instrumentation.ts` checks every 20 seconds while the server runs;
- Admin > Orders and the dashboard poll every 10 seconds and show a notification when an order moves;
- every page that shows orders updates due orders before reading them;
- on serverless hosting (e.g. Vercel), call `GET /api/orders/automation?key=<CRON_SECRET>` from a scheduler.

Code: `libs/orderAutomation.ts` (the rules engine), `utils/orderStatus.ts` (shared timing rules),
`app/api/orders/automation/route.ts`.

## Demo payments
Card, EasyPaisa and JazzCash are demo flows (no money moves). Use card `4242 4242 4242 4242`,
any future expiry and any 3-digit code.
