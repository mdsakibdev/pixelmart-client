"use client";

import { motion } from "motion/react";
import {
  Download,
  LayoutTemplate,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { Logo } from "@/components/layout/navbar";

// Auth pages (Login / Register) live in the (auth) group,
// so they do NOT show the public Navbar and Footer.
// Split-screen design: branding panel on the left (desktop),
// form on the right, animated background blobs.
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      {/* Left branding panel */}
      <section className="relative hidden overflow-hidden bg-[rgb(49,46,129)] lg:flex lg:flex-col lg:justify-between lg:p-12">
        {/* gradient + grid background */}
        <div className="absolute inset-0 bg-gradient-to-br from-[rgb(67,56,202)] via-[rgb(76,29,149)] to-[rgb(49,46,129)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:44px_44px]" />
        <motion.div
          animate={{ y: [0, -24, 0], x: [0, 16, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[rgb(245,158,11)]/25 blur-3xl"
        />
        <motion.div
          animate={{ y: [0, 24, 0], x: [0, -16, 0] }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-[rgb(129,140,248)]/30 blur-3xl"
        />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium text-white backdrop-blur">
            <Sparkles className="h-4 w-4 text-[rgb(245,158,11)]" />
            Digital Product Marketplace
          </span>
          <h2 className="mt-8 max-w-md text-5xl font-bold leading-tight text-white">
            Buy once.{" "}
            <span className="text-[rgb(245,158,11)]">Create forever.</span>
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-white/75">
            Templates, UI kits, source code and e-books from independent
            creators — purchase in seconds, download instantly.
          </p>
        </div>

        {/* floating glass cards */}
        <div className="relative mt-10 space-y-4">
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="flex w-80 items-center gap-4 rounded-2xl bg-white/10 p-4 backdrop-blur-md"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[rgb(245,158,11)] text-white">
              <LayoutTemplate className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">
                Premium UI Kit Bundle
              </p>
              <p className="flex items-center gap-1 text-xs text-white/70">
                <Star className="h-3.5 w-3.5 fill-[rgb(245,158,11)] text-[rgb(245,158,11)]" />
                4.9 · 2,300+ sales
              </p>
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="ml-16 flex w-80 items-center gap-4 rounded-2xl bg-white/10 p-4 backdrop-blur-md"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[rgb(34,197,94)] text-white">
              <Download className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">
                Instant download ready
              </p>
              <p className="text-xs text-white/70">
                Secure delivery after payment
              </p>
            </div>
          </motion.div>
        </div>

        <p className="relative mt-10 flex items-center gap-2 text-sm text-white/70">
          <ShieldCheck className="h-4 w-4 text-[rgb(245,158,11)]" />
          Secure payment · Verified creators · Lifetime access
        </p>
      </section>

      {/* Right form side */}
      <section className="relative flex items-center justify-center overflow-hidden bg-[rgb(250,247,242)] px-4 py-10">
        <motion.div
          animate={{ y: [0, -18, 0], x: [0, 12, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[rgb(67,56,202)]/10 blur-3xl"
        />
        <motion.div
          animate={{ y: [0, 18, 0], x: [0, -12, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-[rgb(245,158,11)]/15 blur-3xl"
        />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative w-full max-w-md"
        >
          <div className="mb-6 flex justify-center lg:justify-start">
            <Logo />
          </div>
          {children}
        </motion.div>
      </section>
    </main>
  );
}
