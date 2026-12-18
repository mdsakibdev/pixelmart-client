"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Package, PackagePlus, PencilLine, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteMyProduct, getMyProducts } from "@/lib/api";
import type { Product } from "@/types";

const STATUS_STYLE: Record<string, string> = {
  approved: "bg-[rgb(220,252,231)] text-[rgb(22,101,52)]",
  pending: "bg-[rgb(254,243,199)] text-[rgb(146,64,14)]",
  rejected: "bg-[rgb(254,242,242)] text-[rgb(185,28,28)]",
  archived: "bg-[rgb(245,245,244)] text-[rgb(87,83,78)]",
};

// My Products: only this seller's products come back from the
// server (seller id from the token). Rejected products show the
// admin's reason so the seller knows what to fix.
export default function MyProductsPage() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState("");
  const [confirmingId, setConfirmingId] = useState("");

  useEffect(() => {
    let ignore = false;
    getMyProducts()
      .then((data) => {
        if (!ignore) setProducts(data);
      })
      .catch(() => {
        if (!ignore) setError("Could not load your products. Is the server running?");
      });
    return () => {
      ignore = true;
    };
  }, []);

  async function handleDelete(productId: string) {
    try {
      await deleteMyProduct(productId);
      setProducts((prev) => prev?.filter((p) => p._id !== productId) ?? prev);
      setConfirmingId("");
      toast.success("Product deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    }
  }

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <h1 className="flex items-center gap-2.5 text-3xl font-bold tracking-tight text-[rgb(28,25,23)]">
            <Package className="h-8 w-8 text-[rgb(67,56,202)]" />
            My Products
          </h1>
          <p className="mt-1 text-[rgb(87,83,78)]">
            {products ? `${products.length} product${products.length === 1 ? "" : "s"} in your store.` : "Your store products."}
          </p>
        </div>
        <Link
          href="/dashboard/seller/products/add"
          className="inline-flex items-center gap-2 rounded-full bg-[rgb(67,56,202)] px-6 py-3 font-semibold text-white transition hover:bg-[rgb(55,48,163)]"
        >
          <PackagePlus className="h-5 w-5" />
          Add Product
        </Link>
      </motion.div>

      {error && (
        <p className="mt-6 rounded-2xl bg-[rgb(254,242,242)] px-5 py-4 text-[rgb(185,28,28)]">{error}</p>
      )}

      {products && products.length === 0 && (
        <div className="mt-8 rounded-3xl border border-dashed border-[rgb(214,211,209)] bg-white p-10 text-center">
          <Package className="mx-auto h-10 w-10 text-[rgb(168,162,158)]" />
          <h2 className="mt-3 text-xl font-bold text-[rgb(28,25,23)]">No products yet</h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-[rgb(87,83,78)]">
            Add your first digital product. After admin approval it will
            appear in Explore for buyers.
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
            className="flex flex-col gap-4 rounded-3xl border border-[rgb(231,229,228)] bg-white p-5 shadow-sm sm:flex-row sm:items-center"
          >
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
                {product.category} · ${product.price}
                {product.oldPrice ? <span className="ml-1 line-through">${product.oldPrice}</span> : null}
                {" · "}{product.totalSales} sales
                {" · "}
                <Star className="mb-0.5 inline h-3.5 w-3.5 fill-[rgb(245,158,11)] text-[rgb(245,158,11)]" />{" "}
                {product.rating > 0 ? product.rating.toFixed(1) : "No ratings yet"}
                {" · "}{new Date(product.createdAt).toLocaleDateString()}
              </p>
              {product.status === "rejected" && product.rejectionReason && (
                <p className="mt-2 rounded-xl bg-[rgb(254,242,242)] px-3 py-2 text-sm text-[rgb(185,28,28)]">
                  Admin reason: {product.rejectionReason}
                </p>
              )}
              {product.status === "pending" && (
                <p className="mt-2 text-sm text-[rgb(146,64,14)]">
                  Waiting for admin approval — not visible to buyers yet.
                </p>
              )}
            </div>
            <div className="shrink-0">
              {confirmingId === product._id ? (
                <div className="flex gap-2">
                  <button onClick={() => handleDelete(product._id)} className="rounded-full bg-[rgb(220,38,38)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[rgb(185,28,28)]">
                    Confirm delete
                  </button>
                  <button onClick={() => setConfirmingId("")} className="rounded-full border border-[rgb(231,229,228)] px-4 py-2 text-sm font-medium text-[rgb(68,64,60)]">
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                <Link
                  href={`/dashboard/seller/products/${product._id}/edit`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(199,210,254)] px-4 py-2 text-sm font-medium text-[rgb(67,56,202)] transition hover:bg-[rgb(67,56,202)] hover:text-white"
                >
                  <PencilLine className="h-4 w-4" />
                  Edit
                </Link>
                <button
                  onClick={() => setConfirmingId(product._id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(254,226,226)] px-4 py-2 text-sm font-medium text-[rgb(220,38,38)] transition hover:bg-[rgb(220,38,38)] hover:text-white"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
