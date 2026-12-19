"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Ban, CheckCircle2, Search, Users } from "lucide-react";
import { toast } from "sonner";
import {
  getAdminUsers,
  setUserBlocked,
  updateUserRole,
  type AdminUser,
} from "@/lib/api";
import { useSession } from "@/lib/auth-client";

const ROLE_STYLE: Record<string, string> = {
  admin: "bg-[rgb(254,243,199)] text-[rgb(146,64,14)]",
  seller: "bg-[rgb(238,242,255)] text-[rgb(67,56,202)]",
  buyer: "bg-[rgb(245,245,244)] text-[rgb(87,83,78)]",
};

// User Management: search, role filter, role change and
// block/unblock. The server refuses to demote/block the only
// active admin and refuses self-blocking.
export default function AdminUsersPage() {
  const { data: session } = useSession();
  const currentUserId = session?.user?.id;
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(() => {
      getAdminUsers(search, role)
        .then((data) => {
          if (!ignore) setUsers(data);
        })
        .catch(() => {
          if (!ignore) setError("Could not load users. Is the server running?");
        });
    }, 300);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [search, role]);

  async function handleRole(user: AdminUser, nextRole: string) {
    if (nextRole === user.role) return;
    setBusyId(user._id);
    try {
      await updateUserRole(user._id, nextRole);
      setUsers((prev) =>
        prev?.map((row) => (row._id === user._id ? { ...row, role: nextRole } : row)) ?? prev,
      );
      toast.success(`${user.name} is now ${nextRole}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Role update failed");
    } finally {
      setBusyId("");
    }
  }

  async function handleBlock(user: AdminUser) {
    const blocked = !user.isBlocked;
    setBusyId(user._id);
    try {
      await setUserBlocked(user._id, blocked);
      setUsers((prev) =>
        prev?.map((row) => (row._id === user._id ? { ...row, isBlocked: blocked } : row)) ?? prev,
      );
      toast.success(blocked ? `${user.name} blocked` : `${user.name} unblocked`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="flex items-center gap-2.5 text-3xl font-bold tracking-tight text-[rgb(28,25,23)]">
          <Users className="h-8 w-8 text-[rgb(67,56,202)]" />
          User Management
        </h1>
        <p className="mt-1 text-[rgb(87,83,78)]">
          Change roles or block accounts. Blocked users lose buying, selling
          and dashboard access.
        </p>
      </motion.div>

      <div className="mt-6 flex flex-wrap gap-3">
        <label className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(168,162,158)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email or store..."
            className="w-full rounded-full border border-[rgb(231,229,228)] bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[rgb(67,56,202)] focus:ring-4 focus:ring-[rgb(238,242,255)]"
          />
        </label>
        <div className="flex gap-1 rounded-full border border-[rgb(231,229,228)] bg-white p-1">
          {["", "buyer", "seller", "admin"].map((option) => (
            <button
              key={option || "all"}
              onClick={() => setRole(option)}
              className={`rounded-full px-4 py-2 text-sm font-medium capitalize transition ${
                role === option
                  ? "bg-[rgb(67,56,202)] text-white"
                  : "text-[rgb(87,83,78)] hover:text-[rgb(28,25,23)]"
              }`}
            >
              {option || "All"}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="mt-6 rounded-2xl bg-[rgb(254,242,242)] px-5 py-4 text-[rgb(185,28,28)]">{error}</p>
      )}
      {!users && !error && <p className="mt-8 text-[rgb(87,83,78)]">Loading users...</p>}
      {users && users.length === 0 && (
        <p className="mt-8 rounded-3xl border border-dashed border-[rgb(214,211,209)] bg-white px-6 py-12 text-center text-[rgb(87,83,78)]">
          No users match this search.
        </p>
      )}

      <div className="mt-6 space-y-3">
        {users?.map((user, index) => (
          <motion.div
            key={user._id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.3) }}
            className={`flex flex-wrap items-center gap-4 rounded-3xl border border-[rgb(231,229,228)] bg-white p-4 shadow-sm ${user.isBlocked ? "opacity-70" : ""}`}
          >
            {user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.image} alt={user.name} className="h-12 w-12 rounded-full object-cover" />
            ) : (
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[rgb(67,56,202)] font-semibold text-white">
                {user.name?.charAt(0) || "U"}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 font-semibold text-[rgb(28,25,23)]">
                {user.name}
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${ROLE_STYLE[user.role] || ROLE_STYLE.buyer}`}>
                  {user.role}
                </span>
                {user._id === currentUserId && (
                  <span className="rounded-full bg-[rgb(67,56,202)] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
                    You
                  </span>
                )}
                {user.isBlocked && (
                  <span className="rounded-full bg-[rgb(254,226,226)] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[rgb(185,28,28)]">
                    Blocked
                  </span>
                )}
              </p>
              <p className="truncate text-sm text-[rgb(87,83,78)]">
                {user.email}
                {user.storeName ? ` · Store: ${user.storeName}` : ""}
              </p>
              <p className="text-xs text-[rgb(120,113,108)]">
                Joined {new Date(user.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={user.role}
                disabled={busyId === user._id || user._id === currentUserId}
                onChange={(e) => handleRole(user, e.target.value)}
                className="rounded-full border border-[rgb(231,229,228)] bg-white px-3 py-2 text-sm font-medium capitalize outline-none transition focus:border-[rgb(67,56,202)] disabled:opacity-50"
                aria-label={`Role for ${user.name}`}
              >
                <option value="buyer">Buyer</option>
                <option value="seller">Seller</option>
                <option value="admin">Admin</option>
              </select>
              <button
                onClick={() => handleBlock(user)}
                disabled={busyId === user._id || user._id === currentUserId}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition disabled:opacity-50 ${
                  user.isBlocked
                    ? "border border-[rgb(187,247,208)] text-[rgb(22,101,52)] hover:bg-[rgb(34,197,94)] hover:text-white"
                    : "border border-[rgb(254,226,226)] text-[rgb(220,38,38)] hover:bg-[rgb(220,38,38)] hover:text-white"
                }`}
              >
                {user.isBlocked ? <CheckCircle2 className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                {user.isBlocked ? "Unblock" : "Block"}
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
