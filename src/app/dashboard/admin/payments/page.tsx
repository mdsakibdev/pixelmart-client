"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { CreditCard, Search } from "lucide-react";
import { getAdminPayments, type AdminPayment } from "@/lib/api";

const STATUS_STYLE: Record<string, string> = {
  paid: "bg-[rgb(220,252,231)] text-[rgb(22,101,52)]",
  failed: "bg-[rgb(254,242,242)] text-[rgb(185,28,28)]",
  refunded: "bg-[rgb(254,243,199)] text-[rgb(146,64,14)]",
};

// Payment Management: transaction list with search/filter.
// Only gateway-safe data exists here — card numbers never
// touch PixelMart; Stripe handles them on its own page.
export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<AdminPayment[] | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(() => {
      getAdminPayments(search, status)
        .then((data) => {
          if (!ignore) setPayments(data);
        })
        .catch(() => {
          if (!ignore) setError("Could not load payments. Is the server running?");
        });
    }, 300);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [search, status]);

  const total = payments?.filter((p) => p.status === "paid").reduce((sum, p) => sum + p.amount, 0) || 0;

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="flex items-center gap-2.5 text-3xl font-bold tracking-tight text-[rgb(28,25,23)]">
          <CreditCard className="h-8 w-8 text-[rgb(67,56,202)]" />
          Payments
        </h1>
        <p className="mt-1 text-[rgb(87,83,78)]">
          {payments
            ? `${payments.length} transactions · $${total.toFixed(2)} paid in this view`
            : "Gateway transactions verified by the server."}
        </p>
      </motion.div>

      <div className="mt-6 flex flex-wrap gap-3">
        <label className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(168,162,158)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search buyer email, transaction or order id..."
            className="w-full rounded-full border border-[rgb(231,229,228)] bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[rgb(67,56,202)] focus:ring-4 focus:ring-[rgb(238,242,255)]"
          />
        </label>
        <div className="flex gap-1 rounded-full border border-[rgb(231,229,228)] bg-white p-1">
          {["", "paid", "failed", "refunded"].map((option) => (
            <button
              key={option || "all"}
              onClick={() => setStatus(option)}
              className={`rounded-full px-4 py-2 text-sm font-medium capitalize transition ${
                status === option
                  ? "bg-[rgb(67,56,202)] text-white"
                  : "text-[rgb(87,83,78)] hover:text-[rgb(28,25,23)]"
              }`}
            >
              {option || "All"}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="mt-6 rounded-2xl bg-[rgb(254,242,242)] px-5 py-4 text-[rgb(185,28,28)]">{error}</p>
      )}
      {!payments && !error && <p className="mt-8 text-[rgb(87,83,78)]">Loading payments...</p>}
      {payments && payments.length === 0 && (
        <p className="mt-8 rounded-3xl border border-dashed border-[rgb(214,211,209)] bg-white px-6 py-12 text-center text-[rgb(87,83,78)]">
          No payments match this search.
        </p>
      )}

      <div className="mt-6 space-y-3">
        {payments?.map((payment, index) => (
          <motion.div
            key={payment._id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.3) }}
            className="flex flex-wrap items-center gap-4 rounded-3xl border border-[rgb(231,229,228)] bg-white p-4 shadow-sm"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[rgb(238,242,255)] text-[rgb(67,56,202)]">
              <CreditCard className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-[rgb(28,25,23)]">{payment.buyerEmail}</p>
              <p className="truncate text-xs text-[rgb(120,113,108)]">
                {payment.gateway} · Order #{String(payment.orderId).slice(-8).toUpperCase()}
                {payment.transactionId ? ` · ${payment.transactionId}` : ""}
              </p>
              <p className="text-xs text-[rgb(120,113,108)]">
                {new Date(payment.createdAt).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })}
              </p>
            </div>
            <div className="text-right">
              <p className="font-bold tabular-nums text-[rgb(28,25,23)]">
                ${payment.amount.toFixed(2)}{" "}
                <span className="text-xs font-medium uppercase text-[rgb(120,113,108)]">{payment.currency}</span>
              </p>
              <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${STATUS_STYLE[payment.status] || STATUS_STYLE.failed}`}>
                {payment.status}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
