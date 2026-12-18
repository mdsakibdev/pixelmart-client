"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { PencilLine, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteReview,
  getMyReviews,
  updateReview,
  type Review,
} from "@/lib/api";

// My Reviews: the buyer's real reviews, with edit and delete.
// Saving goes through the server, which recomputes the product
// rating from active reviews.
export default function BuyerReviewsPage() {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let ignore = false;
    getMyReviews()
      .then((data) => {
        if (!ignore) setReviews(data);
      })
      .catch(() => {
        if (!ignore) setError("Could not load your reviews. Is the server running?");
      });
    return () => {
      ignore = true;
    };
  }, []);

  function startEdit(review: Review) {
    setEditingId(review._id);
    setRating(review.rating);
    setComment(review.comment);
  }

  async function handleSave(reviewId: string) {
    if (comment.trim().length < 10) {
      toast.error("Review must be at least 10 characters");
      return;
    }
    setSaving(true);
    try {
      await updateReview(reviewId, { rating, comment });
      setReviews((prev) =>
        prev?.map((review) =>
          review._id === reviewId ? { ...review, rating, comment } : review,
        ) ?? prev,
      );
      setEditingId("");
      toast.success("Review updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(reviewId: string) {
    try {
      await deleteReview(reviewId);
      setReviews((prev) => prev?.filter((review) => review._id !== reviewId) ?? prev);
      toast.success("Review deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    }
  }

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="flex items-center gap-2.5 text-3xl font-bold tracking-tight text-[rgb(28,25,23)]">
          <Star className="h-8 w-8 text-[rgb(67,56,202)]" />
          My Reviews
        </h1>
        <p className="mt-1 text-[rgb(87,83,78)]">
          Reviews you wrote for products you purchased.
        </p>
      </motion.div>

      {error && (
        <p className="mt-6 rounded-2xl bg-[rgb(254,242,242)] px-5 py-4 text-[rgb(185,28,28)]">{error}</p>
      )}
      {!reviews && !error && (
        <p className="mt-8 text-[rgb(87,83,78)]">Loading your reviews...</p>
      )}
      {reviews && reviews.length === 0 && (
        <div className="mt-8 rounded-3xl border border-dashed border-[rgb(214,211,209)] bg-white px-6 py-14 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[rgb(254,243,199)] text-[rgb(217,119,6)]">
            <Star className="h-7 w-7" />
          </span>
          <p className="mt-4 font-semibold text-[rgb(28,25,23)]">No reviews yet</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-[rgb(87,83,78)]">
            Open a product you purchased and share your experience from its
            review section.
          </p>
          <Link href="/dashboard/buyer/purchases" className="mt-5 inline-block rounded-full bg-[rgb(67,56,202)] px-6 py-3 font-semibold text-white transition hover:bg-[rgb(55,48,163)]">
            See My Purchases
          </Link>
        </div>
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
            <div className="flex items-center gap-4">
              <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-xl bg-[rgb(238,242,255)]">
                {review.productThumbnail && (
                  <Image src={review.productThumbnail} alt={review.productName} fill className="object-cover" sizes="64px" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <Link href={`/products/${review.productId}`} className="block truncate font-semibold text-[rgb(28,25,23)] hover:text-[rgb(67,56,202)]">
                  {review.productName}
                </Link>
                <p className="text-xs text-[rgb(120,113,108)]">
                  {new Date(review.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                </p>
              </div>
              <span className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((value) => (
                  <Star key={value} className={`h-4 w-4 ${value <= review.rating ? "fill-[rgb(245,158,11)] text-[rgb(245,158,11)]" : "text-[rgb(214,211,209)]"}`} />
                ))}
              </span>
            </div>

            {editingId === review._id ? (
              <div className="mt-4">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button key={value} type="button" onClick={() => setRating(value)} aria-label={`${value} stars`} className="transition hover:scale-110">
                      <Star className={`h-7 w-7 ${value <= rating ? "fill-[rgb(245,158,11)] text-[rgb(245,158,11)]" : "text-[rgb(214,211,209)]"}`} />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  className="mt-3 w-full rounded-xl border border-[rgb(231,229,228)] px-4 py-3 text-sm outline-none transition focus:border-[rgb(67,56,202)] focus:ring-4 focus:ring-[rgb(238,242,255)]"
                />
                <div className="mt-3 flex gap-2">
                  <button onClick={() => handleSave(review._id)} disabled={saving} className="rounded-full bg-[rgb(67,56,202)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[rgb(55,48,163)] disabled:opacity-50">
                    {saving ? "Saving..." : "Save"}
                  </button>
                  <button onClick={() => setEditingId("")} className="rounded-full border border-[rgb(231,229,228)] px-5 py-2.5 text-sm font-medium text-[rgb(68,64,60)]">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="mt-3 leading-relaxed text-[rgb(68,64,60)]">{review.comment}</p>
                <div className="mt-4 flex gap-2">
                  <button onClick={() => startEdit(review)} className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(199,210,254)] px-4 py-2 text-sm font-medium text-[rgb(67,56,202)] transition hover:bg-[rgb(67,56,202)] hover:text-white">
                    <PencilLine className="h-4 w-4" /> Edit
                  </button>
                  <button onClick={() => handleDelete(review._id)} className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(254,226,226)] px-4 py-2 text-sm font-medium text-[rgb(220,38,38)] transition hover:bg-[rgb(220,38,38)] hover:text-white">
                    <Trash2 className="h-4 w-4" /> Delete
                  </button>
                </div>
              </>
            )}
          </motion.article>
        ))}
      </div>
    </div>
  );
}
