"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { ArrowRight, Download, Package, ShoppingBag, Wallet } from "lucide-react";
import { toast } from "sonner";
import {
  downloadProduct,
  getBuyerOverview,
  type BuyerOverview,
} from "@/lib/api";
import { useSession } from "@/lib/auth-client";

// Buyer overview v2: one inverted hero stat card with a real
// spending sparkline (from paid orders), white stat cards beside
// it, staggered entrance — Stripe/Linear pattern, PixelMart colors.
export default function BuyerOverviewPage() {
  const { data: session } = useSession();
  const [overview, setOverview] = useState<BuyerOverview | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    getBuyerOverview()
      .then((data) => {
        if (!ignore) setOverview(data);
      })
      .catch(() => {
        if (!ignore)
          setError("Could not load your dashboard. Is the server running?");
      });
    return () => {
      ignore = true;
    };
  }, []);

  // Cumulative spending line from real orders, oldest to newest.
  const sparkData = useMemo(() => {
    if (!overview) return [];
    let running = 0;
    return [...overview.recentOrders]
      .reverse()
      .map((order) => {
        running += order.total;
        return { value: running };
      });
  }, [overview]);

  async function handleDownload(orderId: string, productId: string) {
    try {
      await downloadProduct(orderId, productId);
      toast.success("Download started");
    } catch {
      toast.error("Download failed. Please try again.");
    }
  }

  const sideStats = [
    {
      label: "Total Orders",
      value: overview ? String(overview.totalOrders) : "—",
      icon: ShoppingBag,
    },
    {
      label: "Products Owned",
      value: overview ? String(overview.totalProducts) : "—",
      icon: Package,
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
          Your purchases and downloads live here.
        </p>
      </motion.div>

      {error && (
        <p className="mt-6 rounded-2xl bg-[rgb(254,242,242)] px-5 py-4 text-[rgb(185,28,28)]">
          {error}
        </p>
      )}

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {/* hero stat card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05 }}
          className="relative overflow-hidden rounded-3xl bg-[rgb(24,22,32)] p-6 text-white shadow-xl lg:col-span-1"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[rgb(67,56,202)] opacity-60 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-12 -left-6 h-32 w-32 rounded-full bg-[rgb(245,158,11)] opacity-30 blur-3xl" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-white/60">
                <Wallet className="h-4 w-4" />
                Total Spent
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/70">
                All time
              </span>
            </div>
            <p className="mt-3 text-4xl font-bold tabular-nums tracking-tight">
              {overview ? `$${overview.totalSpent.toFixed(2)}` : "—"}
            </p>
            <div className="mt-4 h-16">
              {sparkData.length > 1 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sparkData} margin={{ top: 2, bottom: 0, left: 0, right: 0 }}>
                    <defs>
                      <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="rgb(245,158,11)" stopOpacity={0.45} />
                        <stop offset="100%" stopColor="rgb(245,158,11)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="rgb(245,158,11)"
                      strokeWidth={2.5}
                      fill="url(#spendFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <p className="pt-4 text-xs text-white/40">
                  Your spending chart appears after a few orders.
                </p>
              )}
            </div>
          </div>
        </motion.div>

        {/* side stat cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
          {sideStats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.12 + index * 0.07 }}
                className="rounded-3xl border border-[rgb(231,229,228)] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgb(238,242,255)] text-[rgb(67,56,202)]">
                  <Icon className="h-5 w-5" />
                </span>
                <p className="mt-4 text-3xl font-bold tabular-nums tracking-tight text-[rgb(28,25,23)]">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm text-[rgb(87,83,78)]">{stat.label}</p>
              </motion.div>
            );
          })}

          {/* explore banner */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.26 }}
            className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[rgb(199,210,254)] bg-[rgb(238,242,255)] p-6 sm:col-span-2"
          >
            <div>
              <p className="font-bold text-[rgb(28,25,23)]">
                Looking for something new?
              </p>
              <p className="text-sm text-[rgb(87,83,78)]">
                Fresh templates, UI kits and source code from creators.
              </p>
            </div>
            <Link
              href="/explore"
              className="group inline-flex items-center gap-2 rounded-full bg-[rgb(67,56,202)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[rgb(55,48,163)]"
            >
              Explore Products
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </motion.div>
        </div>
      </div>

      <div className="mt-10 flex items-center justify-between">
        <h2 className="text-xl font-bold tracking-tight text-[rgb(28,25,23)]">
          Recent Purchases
        </h2>
        <Link
          href="/dashboard/buyer/purchases"
          className="text-sm font-semibold text-[rgb(67,56,202)] hover:underline"
        >
          View all
        </Link>
      </div>

      {!overview && !error && (
        <p className="mt-6 text-[rgb(87,83,78)]">Loading your purchases...</p>
      )}

      {overview && overview.recentOrders.length === 0 && (
        <div className="mt-6 rounded-3xl border border-dashed border-[rgb(214,211,209)] bg-white px-6 py-14 text-center">
          <p className="font-semibold text-[rgb(28,25,23)]">No purchases yet</p>
          <p className="mt-1 text-sm text-[rgb(87,83,78)]">
            Products you buy will appear here with download buttons.
          </p>
        </div>
      )}

      <div className="mt-6 space-y-4">
        {overview?.recentOrders.map((order, orderIndex) => (
          <motion.div
            key={order._id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 + orderIndex * 0.06 }}
            className="rounded-3xl border border-[rgb(231,229,228)] bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-semibold text-[rgb(28,25,23)]">
                Order #{order._id.slice(-8).toUpperCase()}
              </span>
              <span className="text-[rgb(120,113,108)]">
                {new Date(order.createdAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[rgb(220,252,231)] px-3 py-1 text-xs font-semibold text-[rgb(22,101,52)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[rgb(34,197,94)]" />
                PAID
              </span>
            </div>
            <ul className="mt-3 divide-y divide-[rgb(245,245,244)]">
              {order.items.map((item) => (
                <li key={item.productId} className="group flex items-center gap-4 py-3">
                  <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-xl bg-[rgb(238,242,255)]">
                    {item.thumbnail && (
                      <Image
                        src={item.thumbnail}
                        alt={item.name}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-[rgb(28,25,23)]">
                      {item.name}
                    </span>
                    <span className="text-sm tabular-nums text-[rgb(87,83,78)]">
                      ${item.price.toFixed(2)}
                    </span>
                  </span>
                  <button
                    onClick={() => handleDownload(order._id, item.productId)}
                    className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[rgb(67,56,202)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[rgb(55,48,163)] active:scale-[0.98]"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
