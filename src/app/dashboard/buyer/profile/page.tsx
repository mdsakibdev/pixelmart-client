"use client";

import { useSession } from "@/lib/auth-client";

// Profile: shows account info. Role and account status are never
// editable here — only an admin can change roles.
export default function BuyerProfilePage() {
  const { data: session } = useSession();
  const user = session?.user as
    | (typeof session.user & { role?: string })
    | undefined;

  if (!user) return null;

  const rows = [
    { label: "Name", value: user.name },
    { label: "Email", value: user.email },
    { label: "Role", value: (user.role || "buyer").toUpperCase() },
    {
      label: "Member since",
      value: user.createdAt
        ? new Date(user.createdAt).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })
        : "—",
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-[rgb(28,25,23)]">Profile</h1>
      <p className="mt-1 text-[rgb(87,83,78)]">Your PixelMart account.</p>

      <div className="mt-8 max-w-2xl rounded-3xl border border-[rgb(231,229,228)] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-4">
          {user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.image}
              alt={user.name}
              className="h-20 w-20 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[rgb(67,56,202)] text-3xl font-bold text-white">
              {user.name?.charAt(0) || "U"}
            </span>
          )}
          <div>
            <p className="text-2xl font-bold text-[rgb(28,25,23)]">{user.name}</p>
            <p className="text-[rgb(87,83,78)]">{user.email}</p>
            <span className="mt-2 inline-block rounded-full bg-[rgb(238,242,255)] px-3 py-1 text-xs font-semibold capitalize text-[rgb(67,56,202)]">
              {user.role || "buyer"}
            </span>
          </div>
        </div>

        <dl className="mt-8 divide-y divide-[rgb(245,245,244)]">
          {rows.map((row) => (
            <div key={row.label} className="flex justify-between gap-4 py-3.5">
              <dt className="text-sm text-[rgb(87,83,78)]">{row.label}</dt>
              <dd className="text-sm font-semibold text-[rgb(28,25,23)]">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
