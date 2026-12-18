"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Clock3, Store } from "lucide-react";
import { getSellerApplications } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

// Admin landing page. For now it shows the one queue that
// exists — seller applications — with a real pending count.
// User/product/order management arrives in the admin step.
export default function AdminOverviewPage() {
  const { data: session } = useSession();
  const [pendingCount, setPendingCount] = useState<number | null>(null);

  useEffect(() => {
    let ignore = false;
    getSellerApplications()
      .then((rows) => {
        if (!ignore) {
          setPendingCount(
            rows.filter((row) => row.sellerApplication.status === "pending")
              .length,
          );
        }
      })
      .catch(() => {
        if (!ignore) setPendingCount(0);
      });
    return () => {
      ignore = true;
    };
  }, []);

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
          Review seller applications and keep the marketplace healthy.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.05 }}
        className="mt-8 max-w-md rounded-3xl border border-[rgb(231,229,228)] bg-white p-6 shadow-sm"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgb(254,243,199)] text-[rgb(217,119,6)]">
          <Clock3 className="h-5 w-5" />
        </span>
        <p className="mt-4 text-4xl font-bold tabular-nums text-[rgb(28,25,23)]">
          {pendingCount === null ? "—" : pendingCount}
        </p>
        <p className="mt-1 text-sm text-[rgb(87,83,78)]">
          Seller applications waiting for review
        </p>
        <Link
          href="/dashboard/admin/seller-applications"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[rgb(67,56,202)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[rgb(55,48,163)]"
        >
          <Store className="h-4 w-4" />
          Review Applications
          <ArrowRight className="h-4 w-4" />
        </Link>
      </motion.div>
    </div>
  );
}
