"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { BadgeCheck, CalendarDays, Camera, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { updateUser, useSession } from "@/lib/auth-client";

// Professional profile: cover banner, overlapping avatar, account
// facts, and an edit form. Name/photo are editable through
// BetterAuth updateUser; role stays admin-only by design.
export default function BuyerProfilePage() {
  const { data: session } = useSession();
  const user = session?.user as
    | (NonNullable<typeof session>["user"] & { role?: string })
    | undefined;

  if (!user) return null;

  // key remounts the form when the user loads, so the inputs start
  // with the saved values without setState inside an effect.
  return <ProfileForm key={user.id} user={user} />;
}

function ProfileForm({
  user,
}: {
  user: NonNullable<ReturnType<typeof useSession>["data"]>["user"] & {
    role?: string;
  };
}) {
  const router = useRouter();
  const [name, setName] = useState(user.name || "");
  const [image, setImage] = useState(user.image || "");
  const [saving, setSaving] = useState(false);

  const role = user.role || "buyer";
  const dirty = name.trim() !== (user.name || "") || image.trim() !== (user.image || "");

  async function handleSave() {
    if (!name.trim()) {
      toast.error("Name cannot be empty");
      return;
    }
    setSaving(true);
    const { error } = await updateUser({
      name: name.trim(),
      image: image.trim() || undefined,
    });
    setSaving(false);
    if (error) {
      toast.error(error.message || "Could not update profile");
      return;
    }
    toast.success("Profile updated");
    router.refresh();
  }

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight text-[rgb(28,25,23)]">
        Profile
      </h1>
      <p className="mt-1 text-[rgb(87,83,78)]">Your PixelMart account.</p>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="mt-8 rounded-3xl border border-[rgb(231,229,228)] bg-white shadow-sm"
      >
        {/* cover */}
        <div className="relative h-36 overflow-hidden rounded-t-3xl bg-[rgb(24,22,32)] sm:h-44">
          <div className="absolute -left-10 -top-16 h-48 w-48 rounded-full bg-[rgb(67,56,202)] opacity-70 blur-3xl" />
          <div className="absolute -bottom-20 right-10 h-48 w-48 rounded-full bg-[rgb(245,158,11)] opacity-40 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:22px_22px]" />
        </div>

        <div className="px-6 pb-8 sm:px-8">
          {/* avatar + identity */}
          <div className="relative z-10 -mt-12 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={image}
                  alt={user.name}
                  className="h-24 w-24 rounded-3xl object-cover ring-4 ring-white"
                />
              ) : (
                <span className="flex h-24 w-24 items-center justify-center rounded-3xl bg-[rgb(67,56,202)] text-4xl font-bold text-white ring-4 ring-white">
                  {user.name?.charAt(0) || "U"}
                </span>
              )}
              <div className="pb-1 pt-14">
                <p className="flex items-center gap-1.5 text-2xl font-bold tracking-tight text-[rgb(28,25,23)]">
                  {user.name}
                  <BadgeCheck className="h-5 w-5 text-[rgb(67,56,202)]" />
                </p>
                <p className="flex items-center gap-1.5 text-sm text-[rgb(87,83,78)]">
                  <Mail className="h-4 w-4" />
                  {user.email}
                </p>
              </div>
            </div>
            <span className="mb-1 mt-14 rounded-full bg-[rgb(245,158,11)] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-[rgb(28,25,23)]">
              {role}
            </span>
          </div>

          {/* account facts */}
          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-[rgb(250,247,242)] px-4 py-3.5">
              <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-[rgb(120,113,108)]">
                <ShieldCheck className="h-3.5 w-3.5" /> Account type
              </p>
              <p className="mt-1 font-semibold capitalize text-[rgb(28,25,23)]">
                {role}
              </p>
            </div>
            <div className="rounded-2xl bg-[rgb(250,247,242)] px-4 py-3.5">
              <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-[rgb(120,113,108)]">
                <CalendarDays className="h-3.5 w-3.5" /> Member since
              </p>
              <p className="mt-1 font-semibold text-[rgb(28,25,23)]">
                {user.createdAt
                  ? new Date(user.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : "—"}
              </p>
            </div>
            <div className="rounded-2xl bg-[rgb(250,247,242)] px-4 py-3.5">
              <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-[rgb(120,113,108)]">
                <BadgeCheck className="h-3.5 w-3.5" /> Status
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 font-semibold text-[rgb(22,101,52)]">
                <span className="h-2 w-2 rounded-full bg-[rgb(34,197,94)]" />
                Active
              </p>
            </div>
          </div>

          {/* edit form */}
          <div className="mt-8 border-t border-[rgb(245,245,244)] pt-7">
            <h2 className="font-bold text-[rgb(28,25,23)]">Edit profile</h2>
            <p className="mt-0.5 text-sm text-[rgb(87,83,78)]">
              Update your display name and photo. Email and role cannot be
              changed here.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-[rgb(28,25,23)]">
                  Display name
                </span>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your name"
                  className="mt-1.5 w-full rounded-xl border border-[rgb(231,229,228)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[rgb(67,56,202)] focus:ring-4 focus:ring-[rgb(238,242,255)]"
                />
              </label>
              <label className="block">
                <span className="flex items-center gap-1.5 text-sm font-medium text-[rgb(28,25,23)]">
                  <Camera className="h-4 w-4 text-[rgb(120,113,108)]" />
                  Profile photo URL
                </span>
                <input
                  value={image}
                  onChange={(event) => setImage(event.target.value)}
                  placeholder="https://example.com/photo.jpg"
                  className="mt-1.5 w-full rounded-xl border border-[rgb(231,229,228)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[rgb(67,56,202)] focus:ring-4 focus:ring-[rgb(238,242,255)]"
                />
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
              {dirty && (
                <span className="text-sm text-[rgb(217,119,6)]">
                  You have unsaved changes
                </span>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
