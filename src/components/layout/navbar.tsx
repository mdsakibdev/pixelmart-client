"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, LayoutDashboard, LogOut, Menu, Heart, ShoppingCart, X } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { useSession, signOut } from "@/lib/auth-client";

const links = [
  { name: "Home", href: "/" },
  { name: "Explore Products", href: "/explore" },
  { name: "Become a Seller", href: "/become-a-seller" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <span className="grid grid-cols-2 gap-[3px]">
        <span className="h-2.5 w-2.5 rounded-[3px] bg-[rgb(67,56,202)]" />
        <span className="h-2.5 w-2.5 rounded-[3px] bg-[rgb(245,158,11)]" />
        <span className="h-2.5 w-2.5 rounded-[3px] bg-[rgb(245,158,11)]" />
        <span className="h-2.5 w-2.5 rounded-[3px] bg-[rgb(67,56,202)]" />
      </span>
      <span className="font-heading text-xl font-bold tracking-tight text-[rgb(28,25,23)]">
        Pixel<span className="text-[rgb(67,56,202)]">Mart</span>
      </span>
    </Link>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { items, wishlist } = useCart();

  const user = session?.user;
  const role = (user as { role?: string } | undefined)?.role || "buyer";
  const dashboardHref = `/dashboard/${role}`;

  async function handleLogout() {
    await signOut();
    setMenuOpen(false);
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[rgb(231,224,213)] bg-[rgb(250,247,242)]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                pathname === link.href
                  ? "bg-[rgb(238,242,255)] text-[rgb(67,56,202)]"
                  : "text-[rgb(68,64,60)] hover:bg-[rgb(245,240,232)] hover:text-[rgb(28,25,23)]"
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-[rgb(68,64,60)] transition hover:bg-[rgb(254,226,226)] hover:text-[rgb(239,68,68)]"
          >
            <Heart className="h-5 w-5" />
            {wishlist.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[rgb(239,68,68)] text-[11px] font-bold text-white">
                {wishlist.length}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            aria-label="Cart"
            className="relative mr-1 flex h-10 w-10 items-center justify-center rounded-full text-[rgb(68,64,60)] transition hover:bg-[rgb(238,242,255)] hover:text-[rgb(67,56,202)]"
          >
            <ShoppingCart className="h-5 w-5" />
            {items.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[rgb(245,158,11)] text-[11px] font-bold text-[rgb(28,25,23)]">
                {items.length}
              </span>
            )}
          </Link>

          {isPending ? (
            <span className="h-10 w-28 animate-pulse rounded-full bg-[rgb(238,242,255)]" />
          ) : user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 rounded-full border border-[rgb(231,224,213)] bg-white py-1.5 pl-1.5 pr-3 transition hover:border-[rgb(67,56,202)]/40"
              >
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt={user.name}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[rgb(67,56,202)] text-sm font-bold text-white">
                    {user.name?.charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="max-w-28 truncate text-sm font-semibold text-[rgb(28,25,23)]">
                  {user.name}
                </span>
                <ChevronDown className="h-4 w-4 text-[rgb(120,113,108)]" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-[rgb(231,224,213)] bg-white p-2 shadow-xl">
                  <div className="border-b border-[rgb(245,240,232)] px-3 py-2">
                    <p className="truncate text-sm font-semibold text-[rgb(28,25,23)]">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-[rgb(120,113,108)]">
                      {user.email}
                    </p>
                    <span className="mt-1.5 inline-block rounded-full bg-[rgb(238,242,255)] px-2.5 py-0.5 text-xs font-semibold capitalize text-[rgb(67,56,202)]">
                      {role}
                    </span>
                  </div>
                  <Link
                    href={dashboardHref}
                    onClick={() => setMenuOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-[rgb(68,64,60)] transition hover:bg-[rgb(250,247,242)] hover:text-[rgb(67,56,202)]"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-[rgb(220,38,38)] transition hover:bg-[rgb(254,242,242)]"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-4 py-2 text-sm font-medium text-[rgb(68,64,60)] transition-colors hover:text-[rgb(67,56,202)]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-[rgb(67,56,202)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[rgb(55,48,163)]"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="rounded-lg p-2 text-[rgb(28,25,23)] lg:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[rgb(231,224,213)] bg-[rgb(250,247,242)] px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`rounded-xl px-4 py-2.5 text-sm font-medium ${
                  pathname === link.href
                    ? "bg-[rgb(238,242,255)] text-[rgb(67,56,202)]"
                    : "text-[rgb(68,64,60)]"
                }`}
              >
                {link.name}
              </Link>
            ))}
            {user ? (
              <div className="mt-3 space-y-2">
                <Link
                  href={dashboardHref}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-full bg-[rgb(67,56,202)] px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-[rgb(231,224,213)] bg-white px-4 py-2.5 text-sm font-semibold text-[rgb(220,38,38)]"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="mt-3 flex gap-2">
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-full border border-[rgb(231,224,213)] bg-white px-4 py-2.5 text-center text-sm font-semibold text-[rgb(28,25,23)]"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-full bg-[rgb(67,56,202)] px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
