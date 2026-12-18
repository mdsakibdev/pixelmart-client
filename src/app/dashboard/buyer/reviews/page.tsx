import Link from "next/link";
import { Star } from "lucide-react";

// Reviews arrive in the review step: only verified purchasers can
// review, so this page fills up once that system is built.
export default function BuyerReviewsPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-[rgb(28,25,23)]">My Reviews</h1>
      <p className="mt-1 text-[rgb(87,83,78)]">
        Reviews you write for purchased products will appear here.
      </p>
      <div className="mt-8 rounded-3xl border border-dashed border-[rgb(214,211,209)] bg-white px-6 py-14 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[rgb(254,243,199)] text-[rgb(217,119,6)]">
          <Star className="h-7 w-7" />
        </span>
        <p className="mt-4 font-semibold text-[rgb(28,25,23)]">
          No reviews yet
        </p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-[rgb(87,83,78)]">
          After buying a product you can rate it and share your experience
          with other creators.
        </p>
        <Link
          href="/dashboard/buyer/purchases"
          className="mt-5 inline-block rounded-full bg-[rgb(67,56,202)] px-6 py-3 font-semibold text-white transition hover:bg-[rgb(55,48,163)]"
        >
          See My Purchases
        </Link>
      </div>
    </div>
  );
}
