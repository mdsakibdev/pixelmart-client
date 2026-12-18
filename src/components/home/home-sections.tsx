"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  BadgeCheck,
  CreditCard,
  Download,
  Infinity as InfinityIcon,
  Search,
  ShieldCheck,
  Star,
  Store,
} from "lucide-react";
import type { Creator } from "@/types";
import type { Review } from "@/lib/api";

// The lower half of the home page: Featured Creators (real data from
// the /api/creators aggregation), Why Choose PixelMart, How It Works
// and a Become a Seller banner. Client Component only for the
// scroll-in Motion animation; the data still comes from the server.
export default function HomeSections({
  creators,
  reviews = [],
}: {
  creators: Creator[];
  reviews?: Review[];
}) {
  return (
    <>
      {/* Featured Creators */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-wide text-[rgb(245,158,11)]">
            Meet the makers
          </p>
          <h2 className="mt-1 text-3xl font-bold text-[rgb(28,25,23)]">
            Featured Creators
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-[rgb(87,83,78)]">
            Independent designers and developers publishing quality digital
            products on PixelMart.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {creators.map((creator, index) => (
            <motion.div
              key={creator.sellerId}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              className="rounded-3xl border border-[rgb(231,224,213)] bg-white p-6 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              {creator.sellerImage ? (
                <Image
                  src={creator.sellerImage}
                  alt={creator.sellerName}
                  width={72}
                  height={72}
                  className="mx-auto h-[72px] w-[72px] rounded-full object-cover"
                />
              ) : (
                <span className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[rgb(67,56,202)] text-3xl font-bold text-white">
                  {creator.sellerName.charAt(0)}
                </span>
              )}

              <h3 className="mt-4 flex items-center justify-center gap-1.5 text-lg font-bold text-[rgb(28,25,23)]">
                {creator.sellerName}
                <BadgeCheck className="h-5 w-5 text-[rgb(67,56,202)]" />
              </h3>

              <div className="mt-4 grid grid-cols-3 divide-x divide-[rgb(231,224,213)] text-center">
                <div>
                  <p className="text-lg font-bold text-[rgb(28,25,23)]">
                    {creator.productCount}
                  </p>
                  <p className="text-xs text-[rgb(120,113,108)]">Products</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-[rgb(28,25,23)]">
                    {creator.totalSales}
                  </p>
                  <p className="text-xs text-[rgb(120,113,108)]">Sales</p>
                </div>
                <div>
                  <p className="flex items-center justify-center gap-1 text-lg font-bold text-[rgb(28,25,23)]">
                    <Star className="h-4 w-4 fill-[rgb(245,158,11)] text-[rgb(245,158,11)]" />
                    {creator.averageRating.toFixed(1)}
                  </p>
                  <p className="text-xs text-[rgb(120,113,108)]">Rating</p>
                </div>
              </div>

              <Link
                href={`/explore?search=${encodeURIComponent(creator.sellerName)}`}
                className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-[rgb(67,56,202)] px-5 py-2 text-sm font-semibold text-[rgb(67,56,202)] transition hover:bg-[rgb(67,56,202)] hover:text-white"
              >
                View products <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
          ))}
        </div>
      </section>


      {/* Customer Reviews — real verified-purchaser reviews only.
          The section appears once at least 4 genuine reviews exist. */}
      {reviews.length >= 4 && (
        <section className="bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-sm font-bold uppercase tracking-wide text-[rgb(245,158,11)]">
                Verified buyers
              </p>
              <h2 className="mt-1 text-3xl font-bold text-[rgb(28,25,23)]">
                Customer Reviews
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-[rgb(87,83,78)]">
                Every review comes from a buyer who actually purchased the
                product on PixelMart.
              </p>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {reviews.slice(0, 4).map((review, index) => (
                <motion.figure
                  key={review._id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.45, delay: index * 0.08 }}
                  className="flex flex-col rounded-3xl border border-[rgb(231,224,213)] bg-[rgb(250,247,242)] p-6 transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <span className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <Star
                        key={value}
                        className={`h-4 w-4 ${
                          value <= review.rating
                            ? "fill-[rgb(245,158,11)] text-[rgb(245,158,11)]"
                            : "text-[rgb(214,211,209)]"
                        }`}
                      />
                    ))}
                  </span>
                  <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-[rgb(68,64,60)]">
                    “{review.comment}”
                  </blockquote>
                  <figcaption className="mt-5 flex items-center gap-3">
                    {review.buyerImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={review.buyerImage}
                        alt={review.buyerName}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[rgb(67,56,202)] font-bold text-white">
                        {review.buyerName.charAt(0)}
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold text-[rgb(28,25,23)]">
                        {review.buyerName}
                      </span>
                      <Link
                        href={`/products/${review.productId}`}
                        className="block truncate text-xs text-[rgb(67,56,202)] hover:underline"
                      >
                        {review.productName}
                      </Link>
                    </span>
                  </figcaption>
                </motion.figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why Choose PixelMart */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-wide text-[rgb(245,158,11)]">
              Built for creators and buyers
            </p>
            <h2 className="mt-1 text-3xl font-bold text-[rgb(28,25,23)]">
              Why Choose PixelMart
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {whyItems.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className="rounded-3xl border border-[rgb(231,224,213)] bg-[rgb(250,247,242)] p-6 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[rgb(238,242,255)] text-[rgb(67,56,202)]">
                  <item.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-bold text-[rgb(28,25,23)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[rgb(87,83,78)]">
                  {item.text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-wide text-[rgb(245,158,11)]">
            Simple from start to download
          </p>
          <h2 className="mt-1 text-3xl font-bold text-[rgb(28,25,23)]">
            How It Works
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              className="relative rounded-3xl border border-[rgb(231,224,213)] bg-white p-6 shadow-sm"
            >
              <span className="absolute right-6 top-5 text-5xl font-bold text-[rgb(238,242,255)]">
                {index + 1}
              </span>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[rgb(67,56,202)] text-white">
                <step.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-bold text-[rgb(28,25,23)]">
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[rgb(87,83,78)]">
                {step.text}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Become a Seller banner */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-[rgb(67,56,202)] px-6 py-12 text-center sm:px-12">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:40px_40px]" />
          <div className="relative">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-[rgb(245,158,11)]">
              <Store className="h-7 w-7" />
            </span>
            <h2 className="mt-5 text-3xl font-bold text-white sm:text-4xl">
              Sell your digital products on PixelMart
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-[rgb(224,231,255)]">
              Open your store, publish templates, UI kits, code and graphics,
              and earn 90% of every sale.
            </p>
            <Link
              href="/become-seller"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[rgb(245,158,11)] px-7 py-3.5 font-semibold text-[rgb(28,25,23)] transition hover:bg-[rgb(251,191,36)]"
            >
              Become a Seller <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

const whyItems = [
  {
    icon: Download,
    title: "Instant download",
    text: "Your files are ready the moment payment is complete. No waiting, no manual delivery.",
  },
  {
    icon: ShieldCheck,
    title: "Secure payment",
    text: "Payments are verified on our server, so your purchase and download stay protected.",
  },
  {
    icon: BadgeCheck,
    title: "Quality checked",
    text: "Every product is reviewed and approved before it appears in the marketplace.",
  },
  {
    icon: InfinityIcon,
    title: "Lifetime access",
    text: "Buy once and download your purchased products again whenever you need them.",
  },
];

const steps = [
  {
    icon: Search,
    title: "Find your product",
    text: "Search and filter templates, UI kits, source code, graphics and e-books.",
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    text: "Complete checkout in seconds with a verified, secure payment.",
  },
  {
    icon: Download,
    title: "Download instantly",
    text: "Get your files right away and start creating with them today.",
  },
];
