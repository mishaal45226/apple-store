This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.


## Demo catalogue & payments

1. `npm install`
2. `npx prisma db push`
3. `npm run seed` adds the Apple-only catalogue (23 products: iPhones, MacBooks, Macs, Apple Watches, accessories). `npm run seed -- --prune` removes every non-Apple product already in the database; `npm run seed -- --reset` replaces everything.
4. Product pictures are generated illustrations in `public/products` (`npm run images` recreates them). Replace with real photos any time via Admin > Manage Products or by overwriting the files.
5. Prices in `prisma/products.js` marked `v:1` were checked against Pakistani listings (Nov 2026); `v:0` are estimates.
6. Payments are all DEMO: card (no real charge, card number never leaves the browser), EasyPaisa, JazzCash and Cash on Delivery. To go live later, set up the provider and set `CARD_PAYMENT_MODE=live` / `WALLET_PAYMENT_MODE=live`.

## Real photos
Put photos in `public/products/` named `<product>.jpg` (same photo for every colour) or `<product>--<colour>.jpg` (per colour). `npm run images:list` writes IMAGE-LIST.csv with every exact name. Then run `npm run seed -- --images`.
