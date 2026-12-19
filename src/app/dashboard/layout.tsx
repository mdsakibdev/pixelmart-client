"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { motion } from "motion/react";
import {
  CreditCard,
  LayoutDashboard,
  LogOut,
  Package,
  PackagePlus,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";

// Modern dashboard shell, patterns adapted from Linear/Stripe:
// white straight sidebar, animated active pill (motion layoutId),
// grouped menu labels, user card pinned at the bottom.
const MENUS: Record<
  string,
  { label: string; href: string; icon: typeof LayoutDashboard }[]
> = {
  buyer: [
    { label: "Overview", href: "/dashboard/buyer", icon: LayoutDashboard },
    { label: "My Purchases", href: "/dashboard/buyer/purchases", icon: ShoppingBag },
    { label: "My Reviews", href: "/dashboard/buyer/reviews", icon: Star },
    { label: "Profile", href: "/dashboard/buyer/profile", icon: UserRound },
  ],
  // Seller/admin menus grow one page at a time as each step lands,
  // so no menu link ever points at a page that does not exist yet.
  seller: [
    { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
    {
      label: "Add Product",
      href: "/dashboard/seller/products/add",
      icon: PackagePlus,
    },
    { label: "My Products", href: "/dashboard/seller/products", icon: Package },
    { label: "Sales", href: "/dashboard/seller/sales", icon: ReceiptText },
    { label: "Earnings", href: "/dashboard/seller/earnings", icon: Wallet },
    { label: "Reviews", href: "/dashboard/seller/reviews", icon: Star },
    { label: "Store Profile", href: "/dashboard/seller/profile", icon: Store },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    {
      label: "Seller Applications",
      href: "/dashboard/admin/seller-applications",
      icon: Store,
    },
    {
      label: "Product Management",
      href: "/dashboard/admin/products",
      icon: ShieldCheck,
    },
    { label: "User Management", href: "/dashboard/admin/users", icon: Users },
    { label: "Orders", href: "/dashboard/admin/orders", icon: ShoppingBag },
    { label: "Payments", href: "/dashboard/admin/payments", icon: CreditCard },
    { label: "Review Management", href: "/dashboard/admin/reviews", icon: Star },
  ],
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace(`/login?callbackUrl=${pathname}`);
      return;
    }
    const role = (session.user as { role?: string }).role || "buyer";
    if (!pathname.startsWith(`/dashboard/${role}`)) {
      router.replace(`/dashboard/${role}`);
    }
  }, [isPending, session, pathname, router]);

  if (isPending || !session?.user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[rgb(250,247,242)] text-[rgb(87,83,78)]">
        Loading your dashboard...
      </div>
    );
  }

  const user = session.user as typeof session.user & { role?: string };
  const role = user.role || "buyer";
  const menu = MENUS[role] || [];

  async function handleLogout() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[rgb(250,247,242)] lg:flex">
      {/* white sidebar, straight edges (no rounded corners) */}
      <aside className="lg:sticky lg:top-0 lg:h-screen lg:w-72 lg:shrink-0">
        <div className="flex h-full flex-col overflow-hidden border-r border-[rgb(231,229,228)] bg-white text-[rgb(28,25,23)] shadow-sm">
          {/* brand */}
          <Link
            href="/"
            title="Go to home page"
            className="flex items-center gap-3 px-5 pb-2 pt-6 transition hover:opacity-85"
          >
            <span className="grid h-10 w-10 shrink-0 grid-cols-2 gap-[3px] rounded-xl bg-[rgb(238,242,255)] p-[7px]">
              <span className="rounded-[3px] bg-[rgb(129,140,248)]" />
              <span className="rounded-[3px] bg-[rgb(245,158,11)]" />
              <span className="rounded-[3px] bg-[rgb(245,158,11)]" />
              <span className="rounded-[3px] bg-[rgb(129,140,248)]" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-lg font-bold leading-tight">
                PixelMart
              </span>
              <span className="block text-xs capitalize text-[rgb(120,113,108)]">
                {role} dashboard
              </span>
            </span>
          </Link>

          {/* menu */}
          <p className="px-6 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-[rgb(168,162,158)]">
            Menu
          </p>
          <nav className="flex gap-1 overflow-x-auto px-3 pb-4 lg:min-h-0 lg:flex-1 lg:flex-col lg:overflow-y-auto">
            {menu.map((item) => {
              // Longest matching href wins, so /products/add lights
              // Add Product only, not My Products as well.
              const active =
                pathname === item.href ||
                (pathname.startsWith(`${item.href}/`) &&
                  !menu.some(
                    (other) =>
                      other.href !== item.href &&
                      other.href.length > item.href.length &&
                      pathname.startsWith(other.href),
                  ));
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                    active ? "text-white" : "text-[rgb(87,83,78)] hover:bg-[rgb(250,247,242)] hover:text-[rgb(28,25,23)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="dashboard-active-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-[rgb(67,56,202)]"
                    />
                  )}
                  <Icon
                    className={`relative h-5 w-5 ${active ? "text-[rgb(253,224,71)]" : ""}`}
                  />
                  <span className="relative">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* user card */}
          <div className="hidden p-3 lg:block">
            <div className="rounded-2xl bg-[rgb(250,247,242)] p-4">
              <div className="flex items-center gap-3">
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt={user.name}
                    className="h-11 w-11 rounded-full object-cover ring-2 ring-[rgb(238,242,255)]"
                  />
                ) : (
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[rgb(67,56,202)] font-semibold">
                    {user.name?.charAt(0) || "U"}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{user.name}</p>
                  <p className="truncate text-xs text-[rgb(120,113,108)]">{user.email}</p>
                </div>
                <span className="rounded-full bg-[rgb(245,158,11)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[rgb(28,25,23)]">
                  {role}
                </span>
              </div>
              <div className="mt-4 flex gap-2">
                <Link
                  href="/"
                  className="flex-1 rounded-xl border border-[rgb(231,229,228)] bg-white px-3 py-2.5 text-center text-xs font-medium text-[rgb(68,64,60)] transition hover:border-[rgb(67,56,202)] hover:text-[rgb(67,56,202)]"
                >
                  View Website
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[rgb(254,226,226)] bg-white px-3 py-2.5 text-xs font-medium text-[rgb(220,38,38)] transition hover:bg-[rgb(220,38,38)] hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        {children}
      </main>
    </div>
  );
}
