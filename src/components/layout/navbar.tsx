"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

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
  const [open, setOpen] = useState(false);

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
          </nav>
        </div>
      )}
    </header>
  );
}
