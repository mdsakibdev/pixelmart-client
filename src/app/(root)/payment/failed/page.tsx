import Link from "next/link";
import { XCircle } from "lucide-react";

export default function PaymentFailedPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center">
      <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[rgb(254,243,199)] text-[rgb(217,119,6)]">
        <XCircle className="h-10 w-10" />
      </span>
      <h1 className="mt-6 text-3xl font-bold text-[rgb(28,25,23)]">
        Payment failed
      </h1>
      <p className="mt-2 text-[rgb(87,83,78)]">
        Something went wrong with the payment. Your cart is still saved, please try again.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/cart"
          className="rounded-full bg-[rgb(67,56,202)] px-7 py-3 font-semibold text-white transition hover:bg-[rgb(55,48,163)]"
        >
          Back to Cart
        </Link>
        <Link
          href="/explore"
          className="rounded-full border border-[rgb(67,56,202)] px-7 py-3 font-semibold text-[rgb(67,56,202)] transition hover:bg-[rgb(238,242,255)]"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
