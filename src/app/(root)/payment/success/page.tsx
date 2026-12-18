"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { verifyPayment } from "@/lib/api";

// Stripe sends the buyer back here after payment. We do not trust
// the redirect alone — the server asks Stripe directly whether
// the session was really paid before unlocking anything.
function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { clearCart } = useCart();
  const [state, setState] = useState<"checking" | "paid" | "failed">(
    "checking",
  );

  useEffect(() => {
    let ignore = false;
    if (!sessionId) {
      requestAnimationFrame(() => {
        if (!ignore) setState("failed");
      });
      return () => {
        ignore = true;
      };
    }
    verifyPayment(sessionId)
      .then((result) => {
        if (ignore) return;
        if (result.status === "paid") {
          clearCart();
          setState("paid");
        } else {
          setState("failed");
        }
      })
      .catch(() => {
        if (!ignore) setState("failed");
      });
    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  if (state === "checking") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <Loader2 className="mx-auto h-12 w-12 animate-spin text-[rgb(67,56,202)]" />
        <h1 className="mt-6 text-2xl font-bold text-[rgb(28,25,23)]">
          Verifying your payment...
        </h1>
        <p className="mt-2 text-[rgb(87,83,78)]">
          Please wait a moment, do not close this page.
        </p>
      </div>
    );
  }

  if (state === "failed") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[rgb(254,226,226)] text-[rgb(220,38,38)]">
          <XCircle className="h-10 w-10" />
        </span>
        <h1 className="mt-6 text-3xl font-bold text-[rgb(28,25,23)]">
          Payment not completed
        </h1>
        <p className="mt-2 text-[rgb(87,83,78)]">
          We could not verify this payment. If money was taken, it will be
          refunded automatically by Stripe.
        </p>
        <Link
          href="/cart"
          className="mt-7 inline-block rounded-full bg-[rgb(67,56,202)] px-7 py-3 font-semibold text-white transition hover:bg-[rgb(55,48,163)]"
        >
          Back to Cart
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center">
      <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[rgb(220,252,231)] text-[rgb(22,163,74)]">
        <CheckCircle2 className="h-10 w-10" />
      </span>
      <h1 className="mt-6 text-3xl font-bold text-[rgb(28,25,23)]">
        Payment successful!
      </h1>
      <p className="mt-2 text-[rgb(87,83,78)]">
        Your products are now in your purchases. Download them anytime from
        your dashboard.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/dashboard/buyer"
          className="rounded-full bg-[rgb(67,56,202)] px-7 py-3 font-semibold text-white transition hover:bg-[rgb(55,48,163)]"
        >
          Go to My Purchases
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

export default function PaymentSuccessPage() {
  return (
    <Suspense>
      <SuccessContent />
    </Suspense>
  );
}
