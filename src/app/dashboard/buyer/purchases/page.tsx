"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { downloadProduct, getBuyerPurchases, type Order } from "@/lib/api";

// My Purchases: every paid order of this buyer with downloads.
export default function BuyerPurchasesPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    getBuyerPurchases()
      .then((data) => {
        if (!ignore) setOrders(data);
      })
      .catch(() => {
        if (!ignore) setError("Could not load purchases. Is the server running?");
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

  return (
    <div>
      <h1 className="text-3xl font-bold text-[rgb(28,25,23)]">My Purchases</h1>
      <p className="mt-1 text-[rgb(87,83,78)]">
        Download your products anytime. They are yours forever.
      </p>

      {error && (
        <p className="mt-6 rounded-2xl bg-[rgb(254,242,242)] px-5 py-4 text-[rgb(185,28,28)]">
          {error}
        </p>
      )}
      {!orders && !error && (
        <p className="mt-8 text-[rgb(87,83,78)]">Loading your purchases...</p>
      )}
      {orders && orders.length === 0 && (
        <div className="mt-8 rounded-3xl border border-dashed border-[rgb(214,211,209)] bg-white px-6 py-14 text-center">
          <p className="font-semibold text-[rgb(28,25,23)]">No purchases yet</p>
          <Link
            href="/explore"
            className="mt-5 inline-block rounded-full bg-[rgb(67,56,202)] px-6 py-3 font-semibold text-white transition hover:bg-[rgb(55,48,163)]"
          >
            Explore Products
          </Link>
        </div>
      )}

      <div className="mt-8 space-y-4">
        {orders?.map((order) => (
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
              <span className="font-semibold text-[rgb(28,25,23)]">
                ${order.total.toFixed(2)}
              </span>
            </div>
            <ul className="mt-4 divide-y divide-[rgb(245,245,244)]">
              {order.items.map((item) => (
                <li key={item.productId} className="flex items-center gap-4 py-3">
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
                    <Link
                      href={`/products/${item.productId}`}
                      className="block truncate font-medium text-[rgb(28,25,23)] hover:text-[rgb(67,56,202)]"
                    >
                      {item.name}
                    </Link>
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
