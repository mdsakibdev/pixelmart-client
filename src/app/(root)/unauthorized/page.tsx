"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Lock, LogIn } from "lucide-react";

// Unauthorized page (requirement: Unauthorized) — shown when a
// user tries to open a page their role cannot access.
export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center"
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[rgb(238,242,255)] text-[rgb(67,56,202)]">
          <Lock className="h-8 w-8" />
        </div>
        <h1 className="mt-5 text-3xl font-bold text-[rgb(28,25,23)]">
          You do not have access here
        </h1>
        <p className="mt-2 max-w-md text-[rgb(87,83,78)]">
          This page belongs to a different account role. Log in with the
          right account, or head back to the marketplace.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-full bg-[rgb(67,56,202)] px-6 py-3 font-bold text-white transition hover:bg-[rgb(55,48,163)]"
          >
            <LogIn className="h-5 w-5" /> Log In
          </Link>
          <Link
            href="/"
            className="rounded-full border border-[rgb(231,224,213)] bg-white px-6 py-3 font-bold text-[rgb(28,25,23)] transition hover:border-[rgb(67,56,202)]"
          >
            Go Home
          </Link>
        </div>
      </motion.div>
    </main>
  );
}
