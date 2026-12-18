"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { BadgeDollarSign, Package, ShoppingBag, Wallet } from "lucide-react";
import { getSellerOverview, type SellerOverview } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

// Seller overview: real product/sales/earnings numbers from the
// server aggregation. A brand-new seller correctly sees zeros —
// Add Product (next step) is how the first product arrives.
export default function SellerOverviewPage() {
  const { data: session } = useSession();
  const [overview, setOverview] = useState<SellerOverview | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    getSellerOverview()
      .then((data) => {
        if (!ignore) setOverview(data);
      })
      .catch(() => {
        if (!ignore) {
          setError("Could not load your dashboard. Is the server running?");
        }
      });
    return () => {
      ignore = true;
    };
  }, []);

  const stats = [
    {
      label: "Total Products",
      value: overview ? String(overview.products.total) : "—",
      hint: overview
        ? `${overview.products.approved} approved · ${overview.products.pending} pending`
        : "",
      icon: Package,
    },
    {
      label: "Total Sales",
      value: overview ? String(overview.totalSales) : "—",
      hint: "Paid orders only",
      icon: ShoppingBag,
    },
    {
      label: "Net Earnings (90%)",
      value: overview ? `$${overview.netEarnings.toFixed(2)}` : "—",
      hint: overview
        ? `Gross $${overview.grossEarnings.toFixed(2)} before 10% commission`
        : "",
      icon: Wallet,
    },
  ];

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-3xl font-bold tracking-tight text-[rgb(28,25,23)]">
          Welcome back{session?.user?.name ? `, ${session.user.name}` : ""} 👋
        </h1>
        <p className="mt-1 text-[rgb(87,83,78)]">
          {overview?.storeName
            ? `Your store "${overview.storeName}" at a glance.`
            : "Your store at a glance."}
        </p>
      </motion.div>

      {error && (
        <p className="mt-6 rounded-2xl bg-[rgb(254,242,242)] px-5 py-4 text-[rgb(185,28,28)]">
          {error}
        </p>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 + index * 0.06 }}
              className="rounded-3xl border border-[rgb(231,229,228)] bg-white p-6 shadow-sm"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgb(238,242,255)] text-[rgb(67,56,202)]">
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-4 text-3xl font-bold tabular-nums text-[rgb(28,25,23)]">
                {stat.value}
              </p>
              <p className="mt-1 text-sm font-medium text-[rgb(87,83,78)]">
                {stat.label}
              </p>
              {stat.hint && (
                <p className="mt-1 text-xs text-[rgb(120,113,108)]">
                  {stat.hint}
                </p>
              )}
            </motion.div>
          );
        })}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.25 }}
        className="mt-4 rounded-3xl border border-[rgb(231,229,228)] bg-white p-6 shadow-sm"
      >
        <h2 className="flex items-center gap-2 font-bold text-[rgb(28,25,23)]">
          <BadgeDollarSign className="h-5 w-5 text-[rgb(67,56,202)]" />
          Recent Sales
        </h2>
        {overview && overview.recentSales.length === 0 ? (
          <p className="mt-3 text-sm leading-relaxed text-[rgb(87,83,78)]">
            No sales yet — that is expected for a new store. Next step we add
            the Add Product page, then your first product can start selling.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-[rgb(231,229,228)]">
            {overview?.recentSales.map((sale, index) => (
              <li
                key={`${sale.productName}-${index}`}
                className="flex items-center justify-between py-3 text-sm"
              >
                <span className="font-medium text-[rgb(28,25,23)]">
                  {sale.productName}
                </span>
                <span className="tabular-nums text-[rgb(87,83,78)]">
                  ${sale.price.toFixed(2)} ·{" "}
                  {new Date(sale.createdAt).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </motion.div>
    </div>
  );
}
