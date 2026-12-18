"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { BadgeCheck, CalendarDays, Mail, Store } from "lucide-react";
import { toast } from "sonner";
import {
  getSellerProfile,
  updateSellerProfile,
  type SellerProfile,
} from "@/lib/api";

// Store Profile: cover + avatar like the buyer profile, with an
// editable store name/description. The form remounts by key once
// data loads, so inputs start filled without setState in effect.
export default function SellerProfilePage() {
  const [profile, setProfile] = useState<SellerProfile | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    getSellerProfile()
      .then((data) => {
        if (!ignore) setProfile(data);
      })
      .catch(() => {
        if (!ignore) setError("Could not load store profile. Is the server running?");
      });
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div>
      <h1 className="flex items-center gap-2.5 text-3xl font-bold tracking-tight text-[rgb(28,25,23)]">
        <Store className="h-8 w-8 text-[rgb(67,56,202)]" />
        Store Profile
      </h1>
      <p className="mt-1 text-[rgb(87,83,78)]">How buyers see your store on PixelMart.</p>

      {error && (
        <p className="mt-6 rounded-2xl bg-[rgb(254,242,242)] px-5 py-4 text-[rgb(185,28,28)]">{error}</p>
      )}
      {!profile && !error && <p className="mt-8 text-[rgb(87,83,78)]">Loading store profile...</p>}
      {profile && <StoreForm key={profile._id} profile={profile} />}
    </div>
  );
}

function StoreForm({ profile }: { profile: SellerProfile }) {
  const [storeName, setStoreName] = useState(profile.storeName || "");
  const [storeDescription, setStoreDescription] = useState(profile.storeDescription || "");
  const [saving, setSaving] = useState(false);

  const dirty =
    storeName.trim() !== (profile.storeName || "") ||
    storeDescription.trim() !== (profile.storeDescription || "");

  async function handleSave() {
    if (storeDescription.trim().length < 30) {
      toast.error("Store description must be at least 30 characters");
      return;
    }
    setSaving(true);
    try {
      await updateSellerProfile({ storeName, storeDescription });
      toast.success("Store profile updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="mt-8 rounded-3xl border border-[rgb(231,229,228)] bg-white shadow-sm"
    >
      <div className="relative h-36 overflow-hidden rounded-t-3xl bg-[rgb(24,22,32)] sm:h-44">
        <div className="absolute -left-10 -top-16 h-48 w-48 rounded-full bg-[rgb(67,56,202)] opacity-70 blur-3xl" />
        <div className="absolute -bottom-20 right-10 h-48 w-48 rounded-full bg-[rgb(245,158,11)] opacity-40 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:22px_22px]" />
      </div>

      <div className="px-6 pb-8 sm:px-8">
        <div className="relative z-10 -mt-12 flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-end gap-4">
            {profile.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.image} alt={profile.name} className="h-24 w-24 rounded-3xl object-cover ring-4 ring-white" />
            ) : (
              <span className="flex h-24 w-24 items-center justify-center rounded-3xl bg-[rgb(67,56,202)] text-4xl font-bold text-white ring-4 ring-white">
                {(profile.storeName || profile.name)?.charAt(0) || "S"}
              </span>
            )}
            <div className="pb-1 pt-14">
              <p className="flex items-center gap-1.5 text-2xl font-bold tracking-tight text-[rgb(28,25,23)]">
                {storeName || profile.storeName || "Your Store"}
                <BadgeCheck className="h-5 w-5 text-[rgb(67,56,202)]" />
              </p>
              <p className="flex items-center gap-1.5 text-sm text-[rgb(87,83,78)]">
                <Mail className="h-4 w-4" /> {profile.email}
              </p>
            </div>
          </div>
          <span className="mb-1 mt-14 rounded-full bg-[rgb(245,158,11)] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-[rgb(28,25,23)]">
            Seller
          </span>
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-[rgb(250,247,242)] px-4 py-3.5">
            <p className="text-xs font-medium uppercase tracking-wide text-[rgb(120,113,108)]">Owner</p>
            <p className="mt-1 font-semibold text-[rgb(28,25,23)]">{profile.name}</p>
          </div>
          <div className="rounded-2xl bg-[rgb(250,247,242)] px-4 py-3.5">
            <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-[rgb(120,113,108)]">
              <CalendarDays className="h-3.5 w-3.5" /> Member since
            </p>
            <p className="mt-1 font-semibold text-[rgb(28,25,23)]">
              {profile.createdAt
                ? new Date(profile.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
                : "—"}
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-[rgb(245,245,244)] pt-7">
          <h2 className="font-bold text-[rgb(28,25,23)]">Edit store</h2>
          <p className="mt-0.5 text-sm text-[rgb(87,83,78)]">
            Store name must be unique. Email and role cannot be changed here.
          </p>
          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="text-sm font-medium text-[rgb(28,25,23)]">Store name</span>
              <input
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="e.g. Sakib Studio"
                className="mt-1.5 w-full rounded-xl border border-[rgb(231,229,228)] px-4 py-3 text-sm outline-none transition focus:border-[rgb(67,56,202)] focus:ring-4 focus:ring-[rgb(238,242,255)]"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-[rgb(28,25,23)]">
                Store description <span className="font-normal text-[rgb(120,113,108)]">(at least 30 characters)</span>
              </span>
              <textarea
                rows={4}
                value={storeDescription}
                onChange={(e) => setStoreDescription(e.target.value)}
                placeholder="What does your store sell? Who is it for?"
                className="mt-1.5 w-full rounded-xl border border-[rgb(231,229,228)] px-4 py-3 text-sm outline-none transition focus:border-[rgb(67,56,202)] focus:ring-4 focus:ring-[rgb(238,242,255)]"
              />
              <span className="mt-1 block text-right text-xs text-[rgb(120,113,108)]">
                {storeDescription.trim().length}/30
              </span>
            </label>
          </div>
          <div className="mt-6 flex items-center gap-3">
            <button
              onClick={handleSave}
              disabled={!dirty || saving}
              className="rounded-full bg-[rgb(67,56,202)] px-7 py-3 font-semibold text-white transition hover:bg-[rgb(55,48,163)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
            {dirty && <span className="text-sm text-[rgb(217,119,6)]">You have unsaved changes</span>}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
