# PixelMart — Digital Product Marketplace (Client)

![PixelMart Home](public/screenshot.png)

## Purpose
PixelMart is a multi-vendor digital product marketplace where independent creators publish and sell digital products — website templates, UI kits, source-code packages, graphics, e-books and presentation templates — while customers discover, purchase and securely download them instantly.

## Live URL

Live Site: https://pixelmart-client.onrender.com

Server Repository: https://github.com/mdsakibdev/pixelmart-server

## Key Features
- **Three role-based dashboards** — Buyer, Seller and Admin, each with real database statistics and charts
- **AI Asset Finder** — describe what you need and AI recommends matching products from the real catalogue, with reasons
- **AI Chat Assistant** — floating chat widget on every page; answers in Bangla, Banglish or English and shows real product cards
- **Backend search, filtering, sorting & pagination** — Explore page queries run on the server (category, price, rating, file type), not in the browser
- **Stripe checkout** — payment initiated and verified by the Express backend; secure download from My Purchases after payment
- **Seller flow** — Become a Seller application, admin approval, Add Product (starts as Pending), sales & earnings at 90% net (10% platform commission)
- **Admin panel** — user management (role change, block/unblock), seller applications, product approval with rejection reason, orders, payments and review moderation
- **Verified-purchaser reviews** — only buyers with a paid order can review, one review per product, ratings recomputed from real reviews
- **Per-account cart & wishlist** — each account keeps its own cart/wishlist
- **BetterAuth authentication** — email/password (Google-ready), default Buyer role, session survives page reload
- Home page with split hero + live search, Featured Products, Trending marquee, Featured Creators, Why Choose, How It Works and genuine customer reviews
- Loading, error, not-found and unauthorized pages; fully responsive

## Tech Stack
Next.js (App Router) · TypeScript · Tailwind CSS · shadcn/ui · Motion · BetterAuth (MongoDB Adapter) · Recharts

## NPM Packages Used
`next`, `react`, `typescript`, `tailwindcss`, `motion`, `better-auth`, `@better-auth/mongo-adapter`, `mongodb`, `zod`, `sonner`, `lucide-react`, `recharts`

## Environment Variables
```
MONGODB_URI=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=
NEXT_PUBLIC_SERVER_URL=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
NEXT_PUBLIC_IMGBB_API_KEY=
```

## Run Locally
```bash
npm install
npm run dev
```
