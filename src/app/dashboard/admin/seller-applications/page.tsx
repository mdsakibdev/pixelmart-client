"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Check, Clock3, Store, X } from "lucide-react";
import { toast } from "sonner";
import {
  approveSeller,
  getSellerApplications,
  rejectSeller,
  type SellerApplicationRow,
} from "@/lib/api";

// Admin reviews seller applications here. Approve flips the
// buyer's role to seller on the server; reject needs a reason
// the buyer will see on the Become a Seller page.
export default function AdminSellerApplicationsPage() {
  const [rows, setRows] = useState<SellerApplicationRow[] | null>(null);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    let ignore = false;
    getSellerApplications()
      .then((data) => {
        if (!ignore) setRows(data);
      })
      .catch(() => {
        if (!ignore) setRows([]);
      });
    return () => {
      ignore = true;
    };
  }, []);

  async function refresh() {
    setRows(await getSellerApplications());
  }

  async function handleApprove(row: SellerApplicationRow) {
    setBusyId(row._id);
    try {
      await approveSeller(row._id);
      toast.success(`${row.sellerApplication.storeName} is now a seller`);
      await refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Approve failed");
    } finally {
      setBusyId("");
    }
  }

  async function handleReject(row: SellerApplicationRow) {
    const reason = (reasons[row._id] || "").trim();
    if (!reason) {
      toast.error("Write a rejection reason first");
      return;
    }
    setBusyId(row._id);
    try {
      await rejectSeller(row._id, reason);
      toast.success("Application rejected");
      await refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Reject failed");
    } finally {
      setBusyId("");
    }
  }

  const pending = rows?.filter(
    (row) => row.sellerApplication.status === "pending",
  );
  const reviewed = rows?.filter(
    (row) => row.sellerApplication.status !== "pending",
  );

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-3xl font-bold tracking-tight text-[rgb(28,25,23)]">
          Seller Applications
        </h1>
        <p className="mt-1 text-[rgb(87,83,78)]">
          Approve a store and the buyer becomes a seller automatically.
        </p>
      </motion.div>

      {rows === null ? (
        <p className="mt-8 text-[rgb(87,83,78)]">Loading applications...</p>
      ) : rows.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-[rgb(231,229,228)] bg-white p-10 text-center shadow-sm">
          <Store className="mx-auto h-10 w-10 text-[rgb(168,162,158)]" />
          <p className="mt-3 font-semibold text-[rgb(28,25,23)]">
            No seller applications yet
          </p>
          <p className="mt-1 text-sm text-[rgb(87,83,78)]">
            When a buyer applies from Become a Seller, it will appear here.
          </p>
        </div>
      ) : (
        <>
          {pending && pending.length > 0 && (
            <div className="mt-8 space-y-4">
              {pending.map((row, index) => (
                <motion.div
                  key={row._id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: index * 0.05 }}
                  className="rounded-3xl border border-[rgb(231,229,228)] bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-bold text-[rgb(28,25,23)]">
                        {row.sellerApplication.storeName}
                      </h2>
                      <p className="text-sm text-[rgb(87,83,78)]">
                        {row.name} · {row.email}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[rgb(254,243,199)] px-3 py-1 text-xs font-semibold text-[rgb(146,64,14)]">
                      <Clock3 className="h-3.5 w-3.5" /> Pending
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[rgb(68,64,60)]">
                    {row.sellerApplication.storeDescription}
                  </p>
                  {(row.sellerApplication.experience ||
                    row.sellerApplication.portfolioUrl) && (
                    <p className="mt-2 text-sm text-[rgb(87,83,78)]">
                      {row.sellerApplication.experience}
                      {row.sellerApplication.portfolioUrl
                        ? ` · ${row.sellerApplication.portfolioUrl}`
                        : ""}
                    </p>
                  )}
                  <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                    <button
                      onClick={() => handleApprove(row)}
                      disabled={busyId === row._id}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[rgb(22,163,74)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[rgb(21,128,61)] disabled:opacity-50"
                    >
                      <Check className="h-4 w-4" /> Approve Seller
                    </button>
                    <input
                      value={reasons[row._id] || ""}
                      onChange={(e) =>
                        setReasons({ ...reasons, [row._id]: e.target.value })
                      }
                      placeholder="Rejection reason (needed only to reject)"
                      className="flex-1 rounded-full border border-[rgb(231,229,228)] px-5 py-3 text-sm outline-none transition focus:border-[rgb(220,38,38)]"
                    />
                    <button
                      onClick={() => handleReject(row)}
                      disabled={busyId === row._id}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-[rgb(254,226,226)] px-6 py-3 text-sm font-semibold text-[rgb(220,38,38)] transition hover:bg-[rgb(220,38,38)] hover:text-white disabled:opacity-50"
                    >
                      <X className="h-4 w-4" /> Reject
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {reviewed && reviewed.length > 0 && (
            <div className="mt-10">
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-[rgb(168,162,158)]">
                Already reviewed
              </h2>
              <div className="mt-3 divide-y divide-[rgb(231,229,228)] rounded-3xl border border-[rgb(231,229,228)] bg-white shadow-sm">
                {reviewed.map((row) => (
                  <div
                    key={row._id}
                    className="flex flex-wrap items-center justify-between gap-2 px-6 py-4"
                  >
                    <div>
                      <p className="font-semibold text-[rgb(28,25,23)]">
                        {row.sellerApplication.storeName}
                      </p>
                      <p className="text-sm text-[rgb(87,83,78)]">
                        {row.name} · {row.email}
                        {row.sellerApplication.rejectionReason
                          ? ` · ${row.sellerApplication.rejectionReason}`
                          : ""}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        row.sellerApplication.status === "approved"
                          ? "bg-[rgb(220,252,231)] text-[rgb(22,101,52)]"
                          : "bg-[rgb(254,226,226)] text-[rgb(185,28,28)]"
                      }`}
                    >
                      {row.sellerApplication.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
