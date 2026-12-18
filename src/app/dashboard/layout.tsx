"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  LayoutDashboard,
  LogOut,
  ShoppingBag,
  Star,
  UserRound,
} from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { Logo } from "@/components/layout/navbar";

// Dashboard shell: its own sidebar, no public navbar/footer.
// Menu changes by role; buyer menus are ready now, seller/admin
// menus arrive with their dashboards.
const MENUS: Record<string, { label: string; href: string; icon: typeof LayoutDashboard }[]> = {
  buyer: [
    { label: "Overview", href: "/dashboard/buyer", icon: LayoutDashboard },
    { label: "My Purchases", href: "/dashboard/buyer/purchases", icon: ShoppingBag },
    { label: "My Reviews", href: "/dashboard/buyer/reviews", icon: Star },
    { label: "Profile", href: "/dashboard/buyer/profile", icon: UserRound },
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

  // Guests and wrong roles never see the dashboard.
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
      {/* sidebar */}
      <aside className="border-b border-[rgb(231,229,228)] bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-72 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-4 lg:px-6 lg:py-6">
          <Logo />
          <span className="rounded-full bg-[rgb(238,242,255)] px-3 py-1 text-xs font-semibold capitalize text-[rgb(67,56,202)]">
            {role}
          </span>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-4 pb-4 lg:flex-1 lg:flex-col lg:overflow-visible lg:px-4">
          {menu.map((item) => {
            const active =
              item.href === `/dashboard/${role}`
                ? pathname === item.href
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  active
                    ? "bg-[rgb(67,56,202)] text-white"
                    : "text-[rgb(68,64,60)] hover:bg-[rgb(238,242,255)] hover:text-[rgb(67,56,202)]"
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden border-t border-[rgb(231,229,228)] p-4 lg:block">
          <div className="flex items-center gap-3 px-2">
            {user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.image}
                alt={user.name}
                className="h-10 w-10 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[rgb(67,56,202)] font-semibold text-white">
                {user.name?.charAt(0) || "U"}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[rgb(28,25,23)]">
                {user.name}
              </p>
              <p className="truncate text-xs text-[rgb(120,113,108)]">
                {user.email}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="mt-4 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[rgb(220,38,38)] transition hover:bg-[rgb(254,242,242)]"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </button>
          <Link
            href="/"
            className="mt-1 block rounded-xl px-4 py-2 text-sm text-[rgb(87,83,78)] transition hover:text-[rgb(67,56,202)]"
          >
            ← Back to website
          </Link>
        </div>
      </aside>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-10">
        {children}
      </main>
    </div>
  );
}
