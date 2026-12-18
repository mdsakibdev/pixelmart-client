"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { BadgeCheck, PencilLine, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import {
  deleteReview,
  getProductReviews,
  getReviewEligibility,
  submitReview,
  updateReview,
  type Review,
  type ReviewEligibility,
} from "@/lib/api";

// Reviews on the product page. Everyone can read; only a verified
// purchaser (paid order with this product) sees the form. The
// server re-checks everything — this UI state is only guidance.
export default function ProductReviews({ productId }: { productId: string }) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [eligibility, setEligibility] = useState<ReviewEligibility | null>(
    null,
  );
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  async function loadReviews() {
    try {
      setReviews(await getProductReviews(productId));
    } catch {
      setReviews([]);
    }
  }

  useEffect(() => {
    let ignore = false;
    getProductReviews(productId)
      .then((data) => {
        if (!ignore) setReviews(data);
      })
      .catch(() => {
        if (!ignore) setReviews([]);
      });
    return () => {
      ignore = true;
    };
  }, [productId]);

  useEffect(() => {
    if (!session?.user) return;
    let ignore = false;
    getReviewEligibility(productId)
      .then((data) => {
        if (!ignore) setEligibility(data);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [session?.user, productId]);

  const ownReview = eligibility?.ownReview || null;

  function startEdit() {
    if (!ownReview) return;
    setRating(ownReview.rating);
    setComment(ownReview.comment);
    setEditing(true);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (comment.trim().length < 10) {
      toast.error("Review must be at least 10 characters");
      return;
    }
    setSaving(true);
    try {
      if (editing && ownReview) {
        await updateReview(ownReview._id, { rating, comment });
        toast.success("Review updated");
      } else {
        await submitReview({ productId, rating, comment });
        toast.success("Thanks! Your review is live.");
      }
      setEditing(false);
      setComment("");
      setRating(5);
      await loadReviews();
      setEligibility(await getReviewEligibility(productId));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Review failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!ownReview) return;
    try {
      await deleteReview(ownReview._id);
      toast.success("Review deleted");
      setEditing(false);
      await loadReviews();
      setEligibility(await getReviewEligibility(productId));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Delete failed");
    }
  }

  const average =
    reviews && reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : 0;

  return (
    <section className="mt-16">
      <h2 className="text-2xl font-bold text-[rgb(28,25,23)]">
        Customer Reviews
      </h2>
      {reviews && reviews.length > 0 ? (
        <p className="mt-2 flex items-center gap-2 text-sm text-[rgb(87,83,78)]">
          <span className="flex items-center gap-1 font-semibold text-[rgb(28,25,23)]">
            <Star className="h-4 w-4 fill-[rgb(245,158,11)] text-[rgb(245,158,11)]" />
            {average.toFixed(1)}
          </span>
          from {reviews.length} verified{" "}
          {reviews.length === 1 ? "review" : "reviews"}
        </p>
      ) : (
        <p className="mt-2 text-sm text-[rgb(87,83,78)]">
          No reviews yet. Verified purchasers can be the first to review.
        </p>
      )}

      {/* form / honest states */}
      <div className="mt-6 rounded-3xl border border-[rgb(231,224,213)] bg-white p-6 shadow-sm">
        {isPending ? (
          <p className="text-sm text-[rgb(87,83,78)]">Loading...</p>
        ) : !session?.user ? (
          <p className="text-sm text-[rgb(87,83,78)]">
            <Link
              href={`/login?callbackUrl=/products/${productId}`}
              className="font-semibold text-[rgb(67,56,202)] hover:underline"
            >
              Login
            </Link>{" "}
            to write a review. Only verified purchasers can review, so every
            rating here is genuine.
          </p>
        ) : eligibility?.reason === "own-product" ? (
          <p className="text-sm text-[rgb(87,83,78)]">
            This is your own product, so you cannot review it. Buyer reviews
            will appear below.
          </p>
        ) : eligibility && !eligibility.canReview ? (
          <p className="text-sm text-[rgb(87,83,78)]">
            You have not purchased this product yet. After buying it, you can
            leave a verified review here.
          </p>
        ) : ownReview && !editing ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-[rgb(28,25,23)]">
              You reviewed this product ({ownReview.rating} stars).
            </p>
            <div className="flex gap-2">
              <button
                onClick={startEdit}
                className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(199,210,254)] px-4 py-2 text-sm font-medium text-[rgb(67,56,202)] transition hover:bg-[rgb(67,56,202)] hover:text-white"
              >
                <PencilLine className="h-4 w-4" /> Edit
              </button>
              <button
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(254,226,226)] px-4 py-2 text-sm font-medium text-[rgb(220,38,38)] transition hover:bg-[rgb(220,38,38)] hover:text-white"
              >
                <Trash2 className="h-4 w-4" /> Delete
              </button>
            </div>
          </div>
        ) : eligibility?.canReview ? (
          <form onSubmit={handleSubmit}>
            <p className="font-semibold text-[rgb(28,25,23)]">
              {editing ? "Edit your review" : "Write a review"}
            </p>
            <div className="mt-3 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  aria-label={`${value} stars`}
                  className="transition hover:scale-110"
                >
                  <Star
                    className={`h-8 w-8 ${
                      value <= rating
                        ? "fill-[rgb(245,158,11)] text-[rgb(245,158,11)]"
                        : "text-[rgb(214,211,209)]"
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm text-[rgb(87,83,78)]">
                {rating} / 5
              </span>
            </div>
            <textarea
              required
              rows={4}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="How was the quality? What did you like? (at least 10 characters)"
              className="mt-4 w-full rounded-xl border border-[rgb(231,229,228)] px-4 py-3 text-sm outline-none transition focus:border-[rgb(67,56,202)] focus:ring-4 focus:ring-[rgb(238,242,255)]"
            />
            <div className="mt-4 flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-[rgb(67,56,202)] px-7 py-3 font-semibold text-white transition hover:bg-[rgb(55,48,163)] active:scale-[0.98] disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editing
                    ? "Save Review"
                    : "Submit Review"}
              </button>
              {editing && (
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-full border border-[rgb(231,229,228)] px-6 py-3 font-medium text-[rgb(68,64,60)]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        ) : (
          <p className="text-sm text-[rgb(87,83,78)]">Checking your purchase...</p>
        )}
      </div>

      {/* review list */}
      <div className="mt-6 space-y-4">
        {reviews === null && (
          <p className="text-sm text-[rgb(87,83,78)]">Loading reviews...</p>
        )}
        {reviews?.map((review, index) => (
          <motion.article
            key={review._id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.05 }}
            className="rounded-3xl border border-[rgb(231,224,213)] bg-white p-6 shadow-sm"
          >
            <div className="flex items-center gap-3">
              {review.buyerImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={review.buyerImage}
                  alt={review.buyerName}
                  className="h-11 w-11 rounded-full object-cover"
                />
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
                <p className="text-xs text-[rgb(120,113,108)]">
                  {new Date(review.createdAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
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
            </div>
            <p className="mt-3 leading-relaxed text-[rgb(68,64,60)]">
              {review.comment}
            </p>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
