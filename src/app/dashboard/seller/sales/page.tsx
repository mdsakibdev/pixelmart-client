"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { ReceiptText } from "lucide-react";
import { getSellerSales, type SellerSale } from "@/lib/api";

// Sales: every paid sale of this seller's products. The server
// unwinds order items and keeps only this seller's, so the list
// is real sales only — pending/unpaid orders never appear.
export default function SellerSalesPage() {
  const [sales, setSales] = useState<SellerSale[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    getSellerSales()
      .then((data) => {
        if (!ignore) setSales(data);
      })
      .catch(() => {
        if (!ignore) setError("Could not load sales. Is the server running?");
      });
    return () => {
      ignore = true;
    };
  }, []);

  const gross = sales?.reduce((sum, sale) => sum + sale.price, 0) || 0;

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="flex items-center gap-2.5 text-3xl font-bold tracking-tight text-[rgb(28,25,23)]">
          <ReceiptText className="h-8 w-8 text-[rgb(67,56,202)]" />
          Sales
        </h1>
        <p className="mt-1 text-[rgb(87,83,78)]">
          {sales
            ? `${sales.length} paid ${sales.length === 1 ? "sale" : "sales"} · $${gross.toFixed(2)} gross`
            : "Your paid sales will appear here."}
        </p>
      </motion.div>

      {error && (
        <p className="mt-6 rounded-2xl bg-[rgb(254,242,242)] px-5 py-4 text-[rgb(185,28,28)]">{error}</p>
      )}
      {!sales && !error && <p className="mt-8 text-[rgb(87,83,78)]">Loading sales...</p>}
      {sales && sales.length === 0 && (
        <div className="mt-8 rounded-3xl border border-dashed border-[rgb(214,211,209)] bg-white px-6 py-14 text-center">
          <p className="font-semibold text-[rgb(28,25,23)]">No sales yet</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-[rgb(87,83,78)]">
            When a buyer purchases one of your approved products, the sale
            appears here with buyer details.
          </p>
          <Link href="/dashboard/seller/products/add" className="mt-5 inline-block rounded-full bg-[rgb(67,56,202)] px-6 py-3 font-semibold text-white transition hover:bg-[rgb(55,48,163)]">
            Add a Product
          </Link>
        </div>
      )}

      <div className="mt-8 space-y-3">
        {sales?.map((sale, index) => (
          <motion.div
            key={`${sale.orderId}-${sale.productId}-${index}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.3) }}
            className="flex flex-wrap items-center gap-4 rounded-3xl border border-[rgb(231,229,228)] bg-white p-4 shadow-sm"
          >
            <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-[rgb(238,242,255)]">
              {sale.thumbnail && (
                <Image src={sale.thumbnail} alt={sale.productName} fill className="object-cover" sizes="80px" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-[rgb(28,25,23)]">{sale.productName}</p>
              <p className="truncate text-sm text-[rgb(87,83,78)]">
                {sale.buyerName} · {sale.buyerEmail}
              </p>
              <p className="text-xs text-[rgb(120,113,108)]">
                Order #{sale.orderId.slice(-8).toUpperCase()} ·{" "}
                {new Date(sale.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
              </p>
            </div>
            <div className="text-right">
              <p className="font-bold tabular-nums text-[rgb(28,25,23)]">${sale.price.toFixed(2)}</p>
              <p className="text-xs tabular-nums text-[rgb(22,101,52)]">
                You earn ${(sale.price * 0.9).toFixed(2)}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
