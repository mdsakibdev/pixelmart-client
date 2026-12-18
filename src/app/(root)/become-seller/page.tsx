"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  BadgeDollarSign,
  CheckCircle2,
  Clock3,
  LayoutDashboard,
  Rocket,
  ShieldCheck,
  Store,
  UploadCloud,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import {
  applyAsSeller,
  getSellerStatus,
  type SellerStatus,
} from "@/lib/api";

// Become a Seller: buyers apply with store info, admin reviews.
// Pending/rejected states are shown here; approved sellers go
// straight to their dashboard.
export default function BecomeSellerPage() {
  const { data: session, isPending } = useSession();
  const [status, setStatus] = useState<SellerStatus | null>(null);
  const [form, setForm] = useState({
    storeName: "",
    storeDescription: "",
    portfolioUrl: "",
    experience: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!session?.user) return;
    let ignore = false;
    getSellerStatus()
      .then((data) => {
        if (!ignore) setStatus(data);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [session?.user]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (form.storeDescription.trim().length < 30) {
      toast.error("Store description must be at least 30 characters");
      return;
    }
    setSubmitting(true);
    try {
      const result = await applyAsSeller(form);
      toast.success("Application submitted! We will review it soon.");
      setStatus((prev) =>
        prev ? { ...prev, application: result.application } : prev,
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Submission failed",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const perks = [
    {
      icon: BadgeDollarSign,
      title: "Keep 90% of every sale",
      text: "PixelMart takes only a 10% platform commission. The rest is yours.",
    },
    {
      icon: UploadCloud,
      title: "Sell digital products",
      text: "Templates, UI kits, source code, graphics, e-books and more.",
    },
    {
      icon: Rocket,
      title: "Reach ready buyers",
      text: "Your products appear in Explore, search and recommendations.",
    },
    {
      icon: ShieldCheck,
      title: "Secure delivery",
      text: "Files unlock only after verified payment. No manual sending.",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="mx-auto max-w-2xl text-center"
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-[rgb(238,242,255)] px-4 py-1.5 text-sm font-semibold text-[rgb(67,56,202)]">
          <Store className="h-4 w-4" />
          Sell on PixelMart
        </span>
        <h1 className="mt-5 text-4xl font-bold tracking-tight text-[rgb(28,25,23)] sm:text-5xl">
          Turn your work into{" "}
          <span className="text-[rgb(67,56,202)]">income</span>
        </h1>
        <p className="mt-4 text-lg text-[rgb(87,83,78)]">
          Open your store, publish digital products, and earn from every
          download — while PixelMart handles payment and delivery.
        </p>
      </motion.div>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {perks.map((perk, index) => {
          const Icon = perk.icon;
          return (
            <motion.div
              key={perk.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08 + index * 0.06 }}
              className="rounded-3xl border border-[rgb(231,229,228)] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgb(238,242,255)] text-[rgb(67,56,202)]">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-bold text-[rgb(28,25,23)]">{perk.title}</h3>
              <p className="mt-1 text-sm text-[rgb(87,83,78)]">{perk.text}</p>
            </motion.div>
          );
        })}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.2 }}
        className="mx-auto mt-12 max-w-2xl rounded-3xl border border-[rgb(231,229,228)] bg-white p-6 shadow-sm sm:p-8"
      >
        {isPending ? (
          <p className="py-8 text-center text-[rgb(87,83,78)]">Loading...</p>
        ) : !session?.user ? (
          <div className="py-6 text-center">
            <h2 className="text-2xl font-bold text-[rgb(28,25,23)]">
              Login to open your store
            </h2>
            <p className="mx-auto mt-2 max-w-md text-[rgb(87,83,78)]">
              You need a PixelMart account before applying as a seller. It
              takes a minute.
            </p>
            <Link
              href="/login?callbackUrl=/become-seller"
              className="mt-6 inline-block rounded-full bg-[rgb(67,56,202)] px-7 py-3.5 font-semibold text-white transition hover:bg-[rgb(55,48,163)]"
            >
              Login to Continue
            </Link>
          </div>
        ) : status?.role === "seller" ? (
          <div className="py-6 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[rgb(220,252,231)] text-[rgb(22,163,74)]">
              <CheckCircle2 className="h-8 w-8" />
            </span>
            <h2 className="mt-4 text-2xl font-bold text-[rgb(28,25,23)]">
              You are already a seller
            </h2>
            <p className="mt-2 text-[rgb(87,83,78)]">
              {status.storeName
                ? `Your store "${status.storeName}" is live.`
                : "Your store is live."}{" "}
              Manage products and earnings from your dashboard.
            </p>
            <Link
              href="/dashboard/seller"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[rgb(67,56,202)] px-7 py-3.5 font-semibold text-white transition hover:bg-[rgb(55,48,163)]"
            >
              <LayoutDashboard className="h-5 w-5" />
              Go to Seller Dashboard
            </Link>
          </div>
        ) : status?.application?.status === "pending" ? (
          <div className="py-6 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[rgb(254,243,199)] text-[rgb(217,119,6)]">
              <Clock3 className="h-8 w-8" />
            </span>
            <h2 className="mt-4 text-2xl font-bold text-[rgb(28,25,23)]">
              Application under review
            </h2>
            <p className="mx-auto mt-2 max-w-md text-[rgb(87,83,78)]">
              Your store{" "}
              <strong className="text-[rgb(28,25,23)]">
                {status.application.storeName}
              </strong>{" "}
              is waiting for admin approval. Once approved, your account
              becomes a seller automatically.
            </p>
            <span className="mt-5 inline-block rounded-full bg-[rgb(254,243,199)] px-4 py-1.5 text-sm font-semibold text-[rgb(146,64,14)]">
              Status: Pending
            </span>
          </div>
        ) : (
          <>
            {status?.application?.status === "rejected" && (
              <div className="mb-6 flex gap-3 rounded-2xl bg-[rgb(254,242,242)] px-5 py-4 text-sm text-[rgb(185,28,28)]">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <p>
                  Your previous application was rejected
                  {status.application.rejectionReason
                    ? `: ${status.application.rejectionReason}`
                    : "."}{" "}
                  You can apply again below.
                </p>
              </div>
            )}
            <h2 className="text-2xl font-bold text-[rgb(28,25,23)]">
              Apply to become a seller
            </h2>
            <p className="mt-1 text-sm text-[rgb(87,83,78)]">
              Tell us about your store. An admin will review and approve it.
            </p>
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <label className="block">
                <span className="text-sm font-medium text-[rgb(28,25,23)]">
                  Store name *
                </span>
                <input
                  required
                  value={form.storeName}
                  onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                  placeholder="e.g. Sakib Studio"
                  className="mt-1.5 w-full rounded-xl border border-[rgb(231,229,228)] px-4 py-3 text-sm outline-none transition focus:border-[rgb(67,56,202)] focus:ring-4 focus:ring-[rgb(238,242,255)]"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-[rgb(28,25,23)]">
                  Store description *{" "}
                  <span className="font-normal text-[rgb(120,113,108)]">
                    (at least 30 characters)
                  </span>
                </span>
                <textarea
                  required
                  rows={4}
                  value={form.storeDescription}
                  onChange={(e) =>
                    setForm({ ...form, storeDescription: e.target.value })
                  }
                  placeholder="What will you sell? Who is it for?"
                  className="mt-1.5 w-full rounded-xl border border-[rgb(231,229,228)] px-4 py-3 text-sm outline-none transition focus:border-[rgb(67,56,202)] focus:ring-4 focus:ring-[rgb(238,242,255)]"
                />
                <span className="mt-1 block text-right text-xs text-[rgb(120,113,108)]">
                  {form.storeDescription.trim().length}/30
                </span>
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-sm font-medium text-[rgb(28,25,23)]">
                    Portfolio URL
                  </span>
                  <input
                    value={form.portfolioUrl}
                    onChange={(e) =>
                      setForm({ ...form, portfolioUrl: e.target.value })
                    }
                    placeholder="https://..."
                    className="mt-1.5 w-full rounded-xl border border-[rgb(231,229,228)] px-4 py-3 text-sm outline-none transition focus:border-[rgb(67,56,202)] focus:ring-4 focus:ring-[rgb(238,242,255)]"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-[rgb(28,25,23)]">
                    Experience
                  </span>
                  <input
                    value={form.experience}
                    onChange={(e) =>
                      setForm({ ...form, experience: e.target.value })
                    }
                    placeholder="e.g. 2 years UI design"
                    className="mt-1.5 w-full rounded-xl border border-[rgb(231,229,228)] px-4 py-3 text-sm outline-none transition focus:border-[rgb(67,56,202)] focus:ring-4 focus:ring-[rgb(238,242,255)]"
                  />
                </label>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[rgb(67,56,202)] px-7 py-3.5 font-semibold text-white transition hover:bg-[rgb(55,48,163)] active:scale-[0.99] disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Submit Application"}
              </button>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
}
