"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { BadgeCheck, Star } from "lucide-react";
import { getSellerReviews, type Review } from "@/lib/api";

// Seller Reviews: real reviews buyers left on this store's
// products. Only verified purchasers can write them, so every
// rating here is genuine.
export default function SellerReviewsPage() {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    getSellerReviews()
      .then((data) => {
        if (!ignore) setReviews(data);
      })
      .catch(() => {
        if (!ignore) setError("Could not load reviews. Is the server running?");
      });
    return () => {
      ignore = true;
    };
  }, []);

  const average =
    reviews && reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : 0;

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="flex items-center gap-2.5 text-3xl font-bold tracking-tight text-[rgb(28,25,23)]">
          <Star className="h-8 w-8 text-[rgb(67,56,202)]" />
          Reviews
        </h1>
        <p className="mt-1 text-[rgb(87,83,78)]">
          {reviews && reviews.length > 0
            ? `${average.toFixed(1)} average from ${reviews.length} verified ${reviews.length === 1 ? "review" : "reviews"} on your products.`
            : "Reviews buyers leave on your products will appear here."}
        </p>
      </motion.div>

      {error && (
        <p className="mt-6 rounded-2xl bg-[rgb(254,242,242)] px-5 py-4 text-[rgb(185,28,28)]">{error}</p>
      )}
      {!reviews && !error && (
        <p className="mt-8 text-[rgb(87,83,78)]">Loading reviews...</p>
      )}
      {reviews && reviews.length === 0 && (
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
      )}

      <div className="mt-8 space-y-4">
        {reviews?.map((review, index) => (
          <motion.article
            key={review._id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.05 }}
            className="rounded-3xl border border-[rgb(231,229,228)] bg-white p-5 shadow-sm"
          >
            <div className="flex items-center gap-3">
              {review.buyerImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={review.buyerImage} alt={review.buyerName} className="h-11 w-11 rounded-full object-cover" />
              ) : (
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[rgb(67,56,202)] font-bold text-white">
                  {review.buyerName.charAt(0)}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 font-semibold text-[rgb(28,25,23)]">
                  {review.buyerName}
                  <span className="inline-flex items-center gap-1 rounded-full bg-[rgb(220,252,231)] px-2 py-0.5 text-[11px] font-semibold text-[rgb(22,101,52)]">
                    <BadgeCheck className="h-3 w-3" /> Verified purchase
                  </span>
                </p>
                <p className="truncate text-xs text-[rgb(120,113,108)]">
                  on {review.productName} ·{" "}
                  {new Date(review.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                </p>
              </div>
              <span className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((value) => (
                  <Star key={value} className={`h-4 w-4 ${value <= review.rating ? "fill-[rgb(245,158,11)] text-[rgb(245,158,11)]" : "text-[rgb(214,211,209)]"}`} />
                ))}
              </span>
            </div>
            <p className="mt-3 leading-relaxed text-[rgb(68,64,60)]">{review.comment}</p>
          </motion.article>
        ))}
      </div>
    </div>
  );
}
