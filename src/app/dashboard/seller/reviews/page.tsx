"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Star } from "lucide-react";

// Seller reviews: verified-purchaser reviews arrive in the
// review step. Until then this honest empty state shows —
// no fake ratings are ever displayed for a store.
export default function SellerReviewsPage() {
  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="flex items-center gap-2.5 text-3xl font-bold tracking-tight text-[rgb(28,25,23)]">
          <Star className="h-8 w-8 text-[rgb(67,56,202)]" />
          Reviews
        </h1>
        <p className="mt-1 text-[rgb(87,83,78)]">
          Reviews buyers leave on your products will appear here.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08 }}
        className="mt-8 rounded-3xl border border-dashed border-[rgb(214,211,209)] bg-white px-6 py-14 text-center"
      >
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[rgb(254,243,199)] text-[rgb(217,119,6)]">
          <Star className="h-7 w-7" />
        </span>
        <p className="mt-4 font-semibold text-[rgb(28,25,23)]">No reviews yet</p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-[rgb(87,83,78)]">
          Only buyers who purchased a product can review it, so every rating
          on your store is genuine.
        </p>
        <Link href="/dashboard/seller/products" className="mt-5 inline-block rounded-full bg-[rgb(67,56,202)] px-6 py-3 font-semibold text-white transition hover:bg-[rgb(55,48,163)]">
          See My Products
        </Link>
      </motion.div>
    </div>
  );
}
