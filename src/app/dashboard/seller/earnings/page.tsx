"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BadgeDollarSign, Percent, ShoppingBag, Wallet } from "lucide-react";
import { getSellerEarnings, type SellerEarnings } from "@/lib/api";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Earnings: gross sales, 10% platform commission, 90% net.
// Monthly chart and best sellers come from server aggregation
// over paid orders only — a new store honestly shows $0.
export default function SellerEarningsPage() {
  const [earnings, setEarnings] = useState<SellerEarnings | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    getSellerEarnings()
      .then((data) => {
        if (!ignore) setEarnings(data);
      })
      .catch(() => {
        if (!ignore) setError("Could not load earnings. Is the server running?");
      });
    return () => {
      ignore = true;
    };
  }, []);

  const chartData = useMemo(
    () =>
      (earnings?.monthly || []).map((row) => ({
        label: `${MONTHS[row.month - 1]} ${String(row.year).slice(2)}`,
        net: row.net,
        gross: row.gross,
      })),
    [earnings],
  );

  const stats = [
    { label: "Gross Earnings", value: earnings ? `$${earnings.grossEarnings.toFixed(2)}` : "—", icon: BadgeDollarSign, hint: "Before commission" },
    { label: "Platform Commission (10%)", value: earnings ? `$${earnings.commission.toFixed(2)}` : "—", icon: Percent, hint: "PixelMart fee" },
    { label: "Total Sales", value: earnings ? String(earnings.totalSales) : "—", icon: ShoppingBag, hint: "Paid orders only" },
  ];

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="flex items-center gap-2.5 text-3xl font-bold tracking-tight text-[rgb(28,25,23)]">
          <Wallet className="h-8 w-8 text-[rgb(67,56,202)]" />
          Earnings
        </h1>
        <p className="mt-1 text-[rgb(87,83,78)]">You keep 90% of every sale. PixelMart takes 10%.</p>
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
              <Wallet className="h-4 w-4" /> Net Earnings (90%)
            </p>
            <p className="mt-3 text-4xl font-bold tabular-nums tracking-tight">
              {earnings ? `$${earnings.netEarnings.toFixed(2)}` : "—"}
            </p>
            <p className="mt-2 text-xs text-white/45">All time, paid orders only</p>
          </div>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-2">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.12 + index * 0.07 }}
                className="rounded-3xl border border-[rgb(231,229,228)] bg-white p-6 shadow-sm"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgb(238,242,255)] text-[rgb(67,56,202)]">
                  <Icon className="h-5 w-5" />
                </span>
                <p className="mt-4 text-2xl font-bold tabular-nums tracking-tight text-[rgb(28,25,23)]">{stat.value}</p>
                <p className="mt-1 text-sm text-[rgb(87,83,78)]">{stat.label}</p>
                <p className="text-xs text-[rgb(168,162,158)]">{stat.hint}</p>
              </motion.div>
            );
          })}
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.2 }}
        className="mt-6 rounded-3xl border border-[rgb(231,229,228)] bg-white p-6 shadow-sm"
      >
        <h2 className="font-bold text-[rgb(28,25,23)]">Monthly Net Earnings</h2>
        {chartData.length === 0 ? (
          <p className="py-10 text-center text-sm text-[rgb(87,83,78)]">
            No earnings yet — your monthly chart appears after your first sale.
          </p>
        ) : (
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -12 }}>
                <CartesianGrid vertical={false} stroke="rgb(245,245,244)" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: "rgb(120,113,108)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "rgb(120,113,108)" }} axisLine={false} tickLine={false} tickFormatter={(value: number) => `$${value}`} />
                <Tooltip
                  formatter={(value, name) => [`$${Number(value).toFixed(2)}`, name === "net" ? "Net (90%)" : "Gross"]}
                  contentStyle={{ borderRadius: 12, border: "1px solid rgb(231,229,228)", fontSize: 13 }}
                />
                <Bar dataKey="net" fill="rgb(67,56,202)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </motion.div>

      {earnings && earnings.bestSellers.length > 0 && (
        <div className="mt-6 rounded-3xl border border-[rgb(231,229,228)] bg-white p-6 shadow-sm">
          <h2 className="font-bold text-[rgb(28,25,23)]">Best-Selling Products</h2>
          <ul className="mt-4 divide-y divide-[rgb(245,245,244)]">
            {earnings.bestSellers.map((row) => (
              <li key={row.productId} className="flex items-center justify-between gap-4 py-3">
                <span className="min-w-0">
                  <span className="block truncate font-medium text-[rgb(28,25,23)]">{row.productName}</span>
                  <span className="text-sm text-[rgb(87,83,78)]">{row.sales} {row.sales === 1 ? "sale" : "sales"}</span>
                </span>
                <span className="text-right">
                  <span className="block font-bold tabular-nums text-[rgb(28,25,23)]">${row.net.toFixed(2)}</span>
                  <span className="text-xs tabular-nums text-[rgb(120,113,108)]">net of ${row.gross.toFixed(2)}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
