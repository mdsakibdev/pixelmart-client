"use client";

import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

// Error page: Next.js shows this when a route crashes
// (requirement: Error Page). reset() retries rendering.
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[rgb(254,243,199)] text-[rgb(245,158,11)]">
        <AlertTriangle className="h-8 w-8" />
      </div>
      <h1 className="mt-5 text-3xl font-bold text-[rgb(28,25,23)]">
        Something went wrong
      </h1>
      <p className="mt-2 max-w-md text-[rgb(87,83,78)]">
        This page hit an unexpected problem. Try again, or head back home —
        your cart and account are safe.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-full bg-[rgb(67,56,202)] px-6 py-3 font-bold text-white transition hover:bg-[rgb(55,48,163)]"
        >
          <RotateCcw className="h-5 w-5" /> Try Again
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-[rgb(231,224,213)] bg-white px-6 py-3 font-bold text-[rgb(28,25,23)] transition hover:border-[rgb(67,56,202)]"
        >
          <Home className="h-5 w-5" /> Go Home
        </Link>
      </div>
    </main>
  );
}
