"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowRight,
  Check,
  Download,
  Loader2,
  ReceiptText,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useCart } from "@/context/cart-context";
import { verifyPayment } from "@/lib/api";

type OrderItem = { name: string; price: number };
type Order = {
  _id: string;
  items: OrderItem[];
  total: number;
  status: string;
};

// Small celebration pieces that fall once when payment succeeds.
const CONFETTI = [
  { x: -140, delay: 0.05, color: "rgb(67,56,202)", rotate: 160 },
  { x: -95, delay: 0.15, color: "rgb(245,158,11)", rotate: -120 },
  { x: -55, delay: 0.0, color: "rgb(34,197,94)", rotate: 220 },
  { x: -20, delay: 0.2, color: "rgb(245,158,11)", rotate: 90 },
  { x: 25, delay: 0.1, color: "rgb(67,56,202)", rotate: -180 },
  { x: 60, delay: 0.0, color: "rgb(236,72,153)", rotate: 140 },
  { x: 100, delay: 0.18, color: "rgb(34,197,94)", rotate: -90 },
  { x: 145, delay: 0.08, color: "rgb(245,158,11)", rotate: 200 },
];

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { clearCart } = useCart();
  const [state, setState] = useState<"checking" | "paid" | "failed">(
    "checking",
  );
  const [order, setOrder] = useState<Order | null>(null);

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
          setOrder(result.order as Order);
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
    <div className="relative overflow-hidden px-4 py-16 sm:py-20">
      {/* soft brand glows */}
      <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-[130%] rounded-full bg-[rgb(199,210,254)] opacity-50 blur-3xl" />
      <div className="pointer-events-none absolute -top-16 left-1/2 h-72 w-72 translate-x-[30%] rounded-full bg-[rgb(253,230,138)] opacity-50 blur-3xl" />

      <div className="relative mx-auto max-w-xl text-center">
        {/* animated check with one-time confetti */}
        <div className="relative mx-auto h-24 w-24">
          {CONFETTI.map((piece, index) => (
            <motion.span
              key={index}
              initial={{ opacity: 0, x: 0, y: 0, rotate: 0 }}
              animate={{
                opacity: [0, 1, 1, 0],
                x: piece.x,
                y: [0, -46, 54],
                rotate: piece.rotate,
              }}
              transition={{ duration: 1.5, delay: piece.delay, ease: "easeOut" }}
              className="absolute left-1/2 top-1/2 h-2.5 w-1.5 rounded-sm"
              style={{ backgroundColor: piece.color }}
            />
          ))}
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 16 }}
            className="relative flex h-24 w-24 items-center justify-center rounded-full bg-[rgb(34,197,94)] text-white shadow-lg shadow-[rgb(187,247,208)]"
          >
            <motion.span
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.18, type: "spring", stiffness: 300, damping: 14 }}
            >
              <Check className="h-12 w-12" strokeWidth={3} />
            </motion.span>
          </motion.span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.45 }}
        >
          <h1 className="mt-7 text-4xl font-bold tracking-tight text-[rgb(28,25,23)]">
            Payment successful!
          </h1>
          <p className="mx-auto mt-3 max-w-md text-[rgb(87,83,78)]">
            Thank you for your purchase. Your products are unlocked and ready
            to download anytime from your dashboard.
          </p>
        </motion.div>

        {order && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.45 }}
            className="mt-9 rounded-3xl border border-[rgb(231,229,228)] bg-white p-6 text-left shadow-sm"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 font-semibold text-[rgb(28,25,23)]">
                <ReceiptText className="h-5 w-5 text-[rgb(67,56,202)]" />
                Order summary
              </span>
              <span className="rounded-full bg-[rgb(220,252,231)] px-3 py-1 text-xs font-semibold text-[rgb(22,101,52)]">
                PAID
              </span>
            </div>
            <p className="mt-1 text-xs text-[rgb(120,113,108)]">
              Order #{order._id.slice(-8).toUpperCase()}
            </p>

            <ul className="mt-5 space-y-3">
              {order.items.map((item, index) => (
                <li
                  key={index}
                  className="flex items-center justify-between gap-4 text-sm"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[rgb(238,242,255)] text-[rgb(67,56,202)]">
                      <Download className="h-4 w-4" />
                    </span>
                    <span className="truncate font-medium text-[rgb(28,25,23)]">
                      {item.name}
                    </span>
                  </span>
                  <span className="font-semibold text-[rgb(28,25,23)]">
                    ${item.price.toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex items-center justify-between border-t border-dashed border-[rgb(231,229,228)] pt-4">
              <span className="text-sm text-[rgb(87,83,78)]">Total paid</span>
              <span className="text-lg font-bold text-[rgb(28,25,23)]">
                ${order.total.toFixed(2)}
              </span>
            </div>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.45 }}
          className="mt-8 flex flex-wrap justify-center gap-3"
        >
          <Link
            href="/dashboard/buyer"
            className="group inline-flex items-center gap-2 rounded-full bg-[rgb(67,56,202)] px-7 py-3.5 font-semibold text-white transition hover:bg-[rgb(55,48,163)]"
          >
            Go to My Purchases
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/explore"
            className="rounded-full border border-[rgb(67,56,202)] px-7 py-3.5 font-semibold text-[rgb(67,56,202)] transition hover:bg-[rgb(238,242,255)]"
          >
            Continue Shopping
          </Link>
        </motion.div>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-[rgb(120,113,108)]">
          <ShieldCheck className="h-4 w-4 text-[rgb(22,163,74)]" />
          Payment verified securely by Stripe
        </p>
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
