"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Check, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import { approveProduct, getAdminProducts, rejectProduct } from "@/lib/api";
import type { Product } from "@/types";

const FILTERS = [
  { label: "All", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
];

const STATUS_STYLE: Record<string, string> = {
  approved: "bg-[rgb(220,252,231)] text-[rgb(22,101,52)]",
  pending: "bg-[rgb(254,243,199)] text-[rgb(146,64,14)]",
  rejected: "bg-[rgb(254,242,242)] text-[rgb(185,28,28)]",
  archived: "bg-[rgb(245,245,244)] text-[rgb(87,83,78)]",
};

// Product Management: admin approves or rejects seller products.
// Approval is what makes a product visible in Explore; rejection
// needs a reason, which the seller sees in My Products.
export default function AdminProductsPage() {
  const [filter, setFilter] = useState("pending");
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState("");
  const [rejectingId, setRejectingId] = useState("");
  const [reason, setReason] = useState("");
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    let ignore = false;
    getAdminProducts(filter)
      .then((data) => {
        if (!ignore) setProducts(data);
      })
      .catch(() => {
        if (!ignore) setError("Could not load products. Is the server running?");
      });
    return () => {
      ignore = true;
    };
  }, [filter]);

  async function handleApprove(productId: string) {
    setBusyId(productId);
    try {
      await approveProduct(productId);
      toast.success("Product approved — now live in Explore");
      setProducts((prev) =>
        filter === "pending"
          ? prev?.filter((p) => p._id !== productId) ?? prev
          : prev?.map((p) => (p._id === productId ? { ...p, status: "approved" as const } : p)) ?? prev,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Approve failed");
    } finally {
      setBusyId("");
    }
  }

  async function handleReject(productId: string) {
    if (!reason.trim()) {
      toast.error("Write a rejection reason first");
      return;
    }
    setBusyId(productId);
    try {
      await rejectProduct(productId, reason);
      toast.success("Product rejected");
      setRejectingId("");
      setReason("");
      setProducts((prev) =>
        filter === "pending"
          ? prev?.filter((p) => p._id !== productId) ?? prev
          : prev?.map((p) =>
              p._id === productId
                ? { ...p, status: "rejected" as const, rejectionReason: reason }
                : p,
            ) ?? prev,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Reject failed");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="flex items-center gap-2.5 text-3xl font-bold tracking-tight text-[rgb(28,25,23)]">
          <ShieldCheck className="h-8 w-8 text-[rgb(67,56,202)]" />
          Product Management
        </h1>
        <p className="mt-1 text-[rgb(87,83,78)]">
          Review seller products. Approved products go live in Explore.
        </p>
      </motion.div>

      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            onClick={() => setFilter(item.value)}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              filter === item.value
                ? "bg-[rgb(67,56,202)] text-white"
                : "border border-[rgb(231,229,228)] bg-white text-[rgb(68,64,60)] hover:border-[rgb(67,56,202)] hover:text-[rgb(67,56,202)]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <p className="mt-6 rounded-2xl bg-[rgb(254,242,242)] px-5 py-4 text-[rgb(185,28,28)]">{error}</p>
      )}

      {products && products.length === 0 && (
        <div className="mt-8 rounded-3xl border border-dashed border-[rgb(214,211,209)] bg-white p-10 text-center">
          <ShieldCheck className="mx-auto h-10 w-10 text-[rgb(168,162,158)]" />
          <h2 className="mt-3 text-xl font-bold text-[rgb(28,25,23)]">
            No {filter || ""} products
          </h2>
          <p className="mt-1 text-sm text-[rgb(87,83,78)]">
            When a seller submits a product, it will appear here for review.
          </p>
        </div>
      )}

      <div className="mt-8 space-y-4">
        {products?.map((product, index) => (
          <motion.div
            key={product._id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.05 }}
            className="rounded-3xl border border-[rgb(231,229,228)] bg-white p-5 shadow-sm"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={product.thumbnail} alt={product.name} className="aspect-video w-full rounded-2xl object-cover sm:w-44" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-bold text-[rgb(28,25,23)]">{product.name}</h2>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLE[product.status] || STATUS_STYLE.archived}`}>
                    {product.status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[rgb(87,83,78)]">
                  Seller: {product.sellerName} · {product.category} · ${product.price}
                  {product.oldPrice ? <span className="ml-1 line-through">${product.oldPrice}</span> : null}
                  {" · "}{product.fileType} · {product.fileSize}
                  {" · "}{new Date(product.createdAt).toLocaleDateString()}
                </p>
                <p className="mt-2 line-clamp-2 text-sm text-[rgb(87,83,78)]">
                  {product.shortDescription || product.description}
                </p>
                {product.status === "rejected" && product.rejectionReason && (
                  <p className="mt-2 text-sm text-[rgb(185,28,28)]">
                    Rejection reason: {product.rejectionReason}
                  </p>
                )}
              </div>
              {product.status === "pending" && (
                <div className="flex shrink-0 gap-2">
                  <button
                    onClick={() => handleApprove(product._id)}
                    disabled={busyId === product._id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[rgb(22,163,74)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[rgb(21,128,61)] disabled:opacity-60"
                  >
                    <Check className="h-4 w-4" />
                    Approve
                  </button>
                  <button
                    onClick={() => {
                      setRejectingId(rejectingId === product._id ? "" : product._id);
                      setReason("");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(254,226,226)] px-5 py-2.5 text-sm font-semibold text-[rgb(220,38,38)] transition hover:bg-[rgb(220,38,38)] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                    Reject
                  </button>
                </div>
              )}
            </div>

            {rejectingId === product._id && (
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Why is this product rejected? The seller will see this."
                  className="flex-1 rounded-xl border border-[rgb(231,229,228)] px-4 py-3 text-sm outline-none transition focus:border-[rgb(220,38,38)]"
                />
                <button
                  onClick={() => handleReject(product._id)}
                  disabled={busyId === product._id}
                  className="rounded-full bg-[rgb(220,38,38)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[rgb(185,28,28)] disabled:opacity-60"
                >
                  Confirm Reject
                </button>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
