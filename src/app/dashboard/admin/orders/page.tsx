"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight, Search, ShoppingBag } from "lucide-react";
import { getAdminOrders, type Order } from "@/lib/api";

const STATUS_STYLE: Record<string, string> = {
  paid: "bg-[rgb(220,252,231)] text-[rgb(22,101,52)]",
  pending: "bg-[rgb(254,243,199)] text-[rgb(146,64,14)]",
  failed: "bg-[rgb(254,242,242)] text-[rgb(185,28,28)]",
  cancelled: "bg-[rgb(245,245,244)] text-[rgb(87,83,78)]",
};

// Order Management: view, search and filter only. An order
// becomes paid solely through verified Stripe payment — there
// is deliberately no "mark as paid" button anywhere.
export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(() => {
      getAdminOrders(search, status, page)
        .then((data) => {
          if (!ignore) {
            setOrders(data.orders);
            setTotalPages(data.totalPages);
            setTotal(data.total);
          }
        })
        .catch(() => {
          if (!ignore) setError("Could not load orders. Is the server running?");
        });
    }, 300);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [search, status, page]);

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="flex items-center gap-2.5 text-3xl font-bold tracking-tight text-[rgb(28,25,23)]">
          <ShoppingBag className="h-8 w-8 text-[rgb(67,56,202)]" />
          Orders
        </h1>
        <p className="mt-1 text-[rgb(87,83,78)]">
          Every marketplace order. Paid status comes only from verified
          Stripe payment.
        </p>
      </motion.div>

      <div className="mt-6 flex flex-wrap gap-3">
        <label className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(168,162,158)]" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search buyer name, email or order id..."
            className="w-full rounded-full border border-[rgb(231,229,228)] bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[rgb(67,56,202)] focus:ring-4 focus:ring-[rgb(238,242,255)]"
          />
        </label>
        <div className="flex gap-1 rounded-full border border-[rgb(231,229,228)] bg-white p-1">
          {["", "paid", "pending", "failed", "cancelled"].map((option) => (
            <button
              key={option || "all"}
              onClick={() => { setStatus(option); setPage(1); }}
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
      {!orders && !error && <p className="mt-8 text-[rgb(87,83,78)]">Loading orders...</p>}
      {orders && orders.length === 0 && (
        <p className="mt-8 rounded-3xl border border-dashed border-[rgb(214,211,209)] bg-white px-6 py-12 text-center text-[rgb(87,83,78)]">
          No orders match this search.
        </p>
      )}

      <div className="mt-6 space-y-3">
        {orders?.map((order, index) => (
          <motion.div
            key={order._id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.3) }}
            className="rounded-3xl border border-[rgb(231,229,228)] bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-semibold text-[rgb(28,25,23)]">
                Order #{order._id.slice(-8).toUpperCase()}
              </span>
              <span className="text-[rgb(120,113,108)]">
                {new Date(order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
              </span>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${STATUS_STYLE[order.status] || STATUS_STYLE.cancelled}`}>
                {order.status}
              </span>
            </div>
            <p className="mt-1 text-sm text-[rgb(87,83,78)]">
              {order.buyerName} · {order.buyerEmail}
            </p>
            <ul className="mt-3 divide-y divide-[rgb(245,245,244)]">
              {order.items.map((item) => (
                <li key={item.productId} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                  <span className="min-w-0 truncate font-medium text-[rgb(28,25,23)]">{item.name}</span>
                  <span className="font-semibold tabular-nums text-[rgb(28,25,23)]">${item.price.toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center justify-between border-t border-dashed border-[rgb(231,229,228)] pt-3 text-sm">
              <span className="text-[rgb(87,83,78)]">
                Subtotal ${order.subtotal.toFixed(2)} · Discount ${order.discount.toFixed(2)}
              </span>
              <span className="font-bold tabular-nums text-[rgb(28,25,23)]">
                Total ${order.total.toFixed(2)}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="flex items-center gap-1 rounded-full border border-[rgb(231,229,228)] bg-white px-4 py-2 text-sm font-medium text-[rgb(28,25,23)] transition hover:border-[rgb(67,56,202)] disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              onClick={() => setPage(n)}
              className={`h-10 w-10 rounded-full text-sm font-semibold transition ${
                page === n
                  ? "bg-[rgb(67,56,202)] text-white"
                  : "border border-[rgb(231,229,228)] bg-white text-[rgb(87,83,78)] hover:border-[rgb(67,56,202)]"
              }`}
            >
              {n}
            </button>
          ))}
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="flex items-center gap-1 rounded-full border border-[rgb(231,229,228)] bg-white px-4 py-2 text-sm font-medium text-[rgb(28,25,23)] transition hover:border-[rgb(67,56,202)] disabled:opacity-40"
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
          <span className="w-full text-center text-xs text-[rgb(120,113,108)]">
            {total} orders · page {page} of {totalPages}
          </span>
        </div>
      )}
    </div>
  );
}
