"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  BadgeDollarSign,
  Clock3,
  Package,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";
import { getAdminOverview, type AdminOverview } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Admin overview: every number comes from server aggregation
// over real users/products/orders. Revenue counts paid orders
// only; platform commission is 10% of that.
export default function AdminOverviewPage() {
  const { data: session } = useSession();
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    getAdminOverview()
      .then((data) => {
        if (!ignore) setOverview(data);
      })
      .catch(() => {
        if (!ignore) setError("Could not load overview. Is the server running?");
      });
    return () => {
      ignore = true;
    };
  }, []);

  const chartData = useMemo(
    () =>
      (overview?.monthlyRevenue || []).map((row) => ({
        label: `${MONTHS[row.month - 1]} ${String(row.year).slice(2)}`,
        revenue: row.revenue,
        orders: row.orders,
      })),
    [overview],
  );

  const stats = [
    {
      label: "Total Users",
      value: overview ? String(overview.users.total) : "—",
      hint: overview ? `${overview.users.buyer} buyers · ${overview.users.seller} sellers · ${overview.users.admin} admins` : "",
      icon: Users,
    },
    {
      label: "Total Products",
      value: overview ? String(overview.products.total) : "—",
      hint: overview ? `${overview.products.approved} approved · ${overview.products.pending} pending` : "",
      icon: Package,
    },
    {
      label: "Paid Orders",
      value: overview ? String(overview.orders.paid) : "—",
      hint: overview ? `${overview.orders.total} orders in total` : "",
      icon: ShoppingBag,
    },
    {
      label: "Platform Commission",
      value: overview ? `$${overview.platformCommission.toFixed(2)}` : "—",
      hint: "10% of paid revenue",
      icon: BadgeDollarSign,
    },
  ];

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="flex items-center gap-2.5 text-3xl font-bold tracking-tight text-[rgb(28,25,23)]">
          <ShieldCheck className="h-8 w-8 text-[rgb(67,56,202)]" />
          Welcome back{session?.user?.name ? `, ${session.user.name}` : ""} 👋
        </h1>
        <p className="mt-1 text-[rgb(87,83,78)]">
          Marketplace health at a glance — all numbers from live data.
        </p>
      </motion.div>

      {error && (
        <p className="mt-6 rounded-2xl bg-[rgb(254,242,242)] px-5 py-4 text-[rgb(185,28,28)]">{error}</p>
      )}

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05 }}
          className="relative overflow-hidden rounded-3xl bg-[rgb(24,22,32)] p-6 text-white shadow-xl"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[rgb(67,56,202)] opacity-60 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-12 -left-6 h-32 w-32 rounded-full bg-[rgb(245,158,11)] opacity-30 blur-3xl" />
          <div className="relative">
            <p className="flex items-center gap-2 text-sm text-white/60">
              <BadgeDollarSign className="h-4 w-4" /> Total Revenue
            </p>
            <p className="mt-3 text-4xl font-bold tabular-nums tracking-tight">
              {overview ? `$${overview.revenue.toFixed(2)}` : "—"}
            </p>
            <p className="mt-2 text-xs text-white/45">Paid orders only, all time</p>
          </div>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.12 + index * 0.06 }}
                className="rounded-3xl border border-[rgb(231,229,228)] bg-white p-6 shadow-sm"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgb(238,242,255)] text-[rgb(67,56,202)]">
                  <Icon className="h-5 w-5" />
                </span>
                <p className="mt-4 text-3xl font-bold tabular-nums tracking-tight text-[rgb(28,25,23)]">{stat.value}</p>
                <p className="mt-1 text-sm text-[rgb(87,83,78)]">{stat.label}</p>
                {stat.hint && <p className="text-xs text-[rgb(168,162,158)]">{stat.hint}</p>}
              </motion.div>
            );
          })}
        </div>
      </div>

      {(overview?.pendingApplications || 0) + (overview?.products.pending || 0) > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.2 }}
          className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[rgb(253,230,138)] bg-[rgb(255,251,235)] p-6"
        >
          <p className="flex items-center gap-2 font-semibold text-[rgb(146,64,14)]">
            <Clock3 className="h-5 w-5" />
            Waiting for review: {overview?.pendingApplications || 0} seller{" "}
            {(overview?.pendingApplications || 0) === 1 ? "application" : "applications"},{" "}
            {overview?.products.pending || 0} pending{" "}
            {(overview?.products.pending || 0) === 1 ? "product" : "products"}
          </p>
          <div className="flex gap-2">
            <Link href="/dashboard/admin/seller-applications" className="group inline-flex items-center gap-1.5 rounded-full bg-[rgb(67,56,202)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[rgb(55,48,163)]">
              <Store className="h-4 w-4" /> Applications
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link href="/dashboard/admin/products" className="rounded-full border border-[rgb(67,56,202)] px-5 py-2.5 text-sm font-semibold text-[rgb(67,56,202)] transition hover:bg-[rgb(238,242,255)]">
              Products
            </Link>
          </div>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.26 }}
        className="mt-6 rounded-3xl border border-[rgb(231,229,228)] bg-white p-6 shadow-sm"
      >
        <h2 className="font-bold text-[rgb(28,25,23)]">Monthly Revenue</h2>
        {chartData.length === 0 ? (
          <p className="py-10 text-center text-sm text-[rgb(87,83,78)]">
            No paid orders yet — the revenue chart appears after the first sale.
          </p>
        ) : (
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -12 }}>
                <defs>
                  <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgb(67,56,202)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="rgb(67,56,202)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="rgb(245,245,244)" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: "rgb(120,113,108)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "rgb(120,113,108)" }} axisLine={false} tickLine={false} tickFormatter={(value: number) => `$${value}`} />
                <Tooltip
                  formatter={(value, name) => [
                    name === "revenue" ? `$${Number(value).toFixed(2)}` : value,
                    name === "revenue" ? "Revenue" : "Orders",
                  ]}
                  contentStyle={{ borderRadius: 12, border: "1px solid rgb(231,229,228)", fontSize: 13 }}
                />
                <Area type="monotone" dataKey="revenue" stroke="rgb(67,56,202)" strokeWidth={2.5} fill="url(#revenueFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </motion.div>
    </div>
  );
}
