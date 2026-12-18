"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Search, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { getAdminReviews, removeReview, type Review } from "@/lib/api";

// Review Management: admin sees every review and can remove one
// with a required moderation reason. Removed reviews disappear
// from the site and the product rating is recomputed.
export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(() => {
      getAdminReviews(search, status)
        .then((data) => {
          if (!ignore) {
            setReviews(data);
            setError("");
          }
        })
        .catch(() => {
          if (!ignore) setError("Could not load reviews. Is the server running?");
        });
    }, 300);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [search, status]);

  async function handleRemove(reviewId: string) {
    const reason = (reasons[reviewId] || "").trim();
    if (reason.length < 5) {
      toast.error("Write a moderation reason first");
      return;
    }
    try {
      await removeReview(reviewId, reason);
      setReviews((prev) =>
        prev?.map((review) =>
          review._id === reviewId
            ? { ...review, status: "removed", moderationReason: reason }
            : review,
        ) ?? prev,
      );
      toast.success("Review removed");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Remove failed");
    }
  }

  const filters = [
    { label: "All", value: "" },
    { label: "Active", value: "active" },
    { label: "Removed", value: "removed" },
  ];

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="flex items-center gap-2.5 text-3xl font-bold tracking-tight text-[rgb(28,25,23)]">
          <Star className="h-8 w-8 text-[rgb(67,56,202)]" />
          Review Management
        </h1>
        <p className="mt-1 text-[rgb(87,83,78)]">
          Moderate buyer reviews. Removal always needs a reason.
        </p>
      </motion.div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <label className="relative min-w-56 flex-1">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(120,113,108)]" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search product, buyer or comment..."
            className="w-full rounded-full border border-[rgb(231,229,228)] bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[rgb(67,56,202)] focus:ring-4 focus:ring-[rgb(238,242,255)]"
          />
        </label>
        <div className="flex gap-2">
          {filters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setStatus(filter.value)}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                status === filter.value
                  ? "bg-[rgb(67,56,202)] text-white"
                  : "border border-[rgb(231,229,228)] bg-white text-[rgb(68,64,60)] hover:border-[rgb(67,56,202)] hover:text-[rgb(67,56,202)]"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="mt-6 rounded-2xl bg-[rgb(254,242,242)] px-5 py-4 text-[rgb(185,28,28)]">{error}</p>
      )}
      {!reviews && !error && (
        <p className="mt-8 text-[rgb(87,83,78)]">Loading reviews...</p>
      )}
      {reviews && reviews.length === 0 && (
        <div className="mt-8 rounded-3xl border border-dashed border-[rgb(214,211,209)] bg-white px-6 py-14 text-center">
          <p className="font-semibold text-[rgb(28,25,23)]">No reviews found</p>
          <p className="mt-1 text-sm text-[rgb(87,83,78)]">
            Buyer reviews will appear here for moderation.
          </p>
        </div>
      )}

      <div className="mt-6 space-y-4">
        {reviews?.map((review, index) => (
          <motion.article
            key={review._id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.04 }}
            className="rounded-3xl border border-[rgb(231,229,228)] bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-[rgb(28,25,23)]">
                  {review.productName}
                </p>
                <p className="text-xs text-[rgb(120,113,108)]">
                  by {review.buyerName} ·{" "}
                  {new Date(review.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                </p>
              </div>
              <span className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((value) => (
                  <Star key={value} className={`h-4 w-4 ${value <= review.rating ? "fill-[rgb(245,158,11)] text-[rgb(245,158,11)]" : "text-[rgb(214,211,209)]"}`} />
                ))}
              </span>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                review.status === "active"
                  ? "bg-[rgb(220,252,231)] text-[rgb(22,101,52)]"
                  : "bg-[rgb(254,242,242)] text-[rgb(185,28,28)]"
              }`}>
                {review.status}
              </span>
            </div>
            <p className="mt-3 leading-relaxed text-[rgb(68,64,60)]">{review.comment}</p>

            {review.status === "removed" ? (
              <p className="mt-3 rounded-xl bg-[rgb(254,242,242)] px-3 py-2 text-sm text-[rgb(185,28,28)]">
                Removed: {review.moderationReason}
              </p>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                <input
                  value={reasons[review._id] || ""}
                  onChange={(event) =>
                    setReasons((prev) => ({ ...prev, [review._id]: event.target.value }))
                  }
                  placeholder="Moderation reason (required to remove)"
                  className="min-w-56 flex-1 rounded-full border border-[rgb(231,229,228)] px-4 py-2.5 text-sm outline-none transition focus:border-[rgb(220,38,38)]"
                />
                <button
                  onClick={() => handleRemove(review._id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(254,226,226)] px-4 py-2.5 text-sm font-medium text-[rgb(220,38,38)] transition hover:bg-[rgb(220,38,38)] hover:text-white"
                >
                  <Trash2 className="h-4 w-4" /> Remove
                </button>
              </div>
            )}
          </motion.article>
        ))}
      </div>
    </div>
  );
}
