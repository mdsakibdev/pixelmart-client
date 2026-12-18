"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { DollarSign, Download, Package, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import {
  downloadProduct,
  getBuyerOverview,
  type BuyerOverview,
} from "@/lib/api";
import { useSession } from "@/lib/auth-client";

// Buyer overview: real numbers from this buyer's paid orders.
// Express calculates them with aggregation; this page only shows.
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
        if (!ignore) setError("Could not load your dashboard. Is the server running?");
      });
    return () => {
      ignore = true;
    };
  }, []);

  async function handleDownload(orderId: string, productId: string) {
    try {
      await downloadProduct(orderId, productId);
      toast.success("Download started");
    } catch {
      toast.error("Download failed. Please try again.");
    }
  }

  const stats = [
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
    {
      label: "Total Spent",
      value: overview ? `$${overview.totalSpent.toFixed(2)}` : "—",
      icon: DollarSign,
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-[rgb(28,25,23)]">
        Welcome back{session?.user?.name ? `, ${session.user.name}` : ""} 👋
      </h1>
      <p className="mt-1 text-[rgb(87,83,78)]">
        Your purchases and downloads live here.
      </p>

      {error && (
        <p className="mt-6 rounded-2xl bg-[rgb(254,242,242)] px-5 py-4 text-[rgb(185,28,28)]">
          {error}
        </p>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-3xl border border-[rgb(231,229,228)] bg-white p-6 shadow-sm"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgb(238,242,255)] text-[rgb(67,56,202)]">
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-4 text-3xl font-bold text-[rgb(28,25,23)]">
                {stat.value}
              </p>
              <p className="mt-1 text-sm text-[rgb(87,83,78)]">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-10 flex items-center justify-between">
        <h2 className="text-xl font-bold text-[rgb(28,25,23)]">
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
          <p className="font-semibold text-[rgb(28,25,23)]">
            No purchases yet
          </p>
          <p className="mt-1 text-sm text-[rgb(87,83,78)]">
            Products you buy will appear here with download buttons.
          </p>
          <Link
            href="/explore"
            className="mt-5 inline-block rounded-full bg-[rgb(67,56,202)] px-6 py-3 font-semibold text-white transition hover:bg-[rgb(55,48,163)]"
          >
            Explore Products
          </Link>
        </div>
      )}

      <div className="mt-6 space-y-4">
        {overview?.recentOrders.map((order) => (
          <div
            key={order._id}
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
              <span className="rounded-full bg-[rgb(220,252,231)] px-3 py-1 text-xs font-semibold text-[rgb(22,101,52)]">
                PAID
              </span>
            </div>
            <ul className="mt-4 divide-y divide-[rgb(245,245,244)]">
              {order.items.map((item) => (
                <li
                  key={item.productId}
                  className="flex items-center gap-4 py-3"
                >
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
                    <span className="text-sm text-[rgb(87,83,78)]">
                      ${item.price.toFixed(2)}
                    </span>
                  </span>
                  <button
                    onClick={() => handleDownload(order._id, item.productId)}
                    className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[rgb(67,56,202)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[rgb(55,48,163)]"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
