import Link from "next/link";
import { Compass, Home } from "lucide-react";

// Not Found page: shown for unknown URLs (requirement: Not Found).
export default function NotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-7xl font-bold text-[rgb(67,56,202)]">404</p>
      <h1 className="mt-3 text-3xl font-bold text-[rgb(28,25,23)]">
        This page wandered off
      </h1>
      <p className="mt-2 max-w-md text-[rgb(87,83,78)]">
        The page you are looking for does not exist or may have moved.
        Let us get you back to the good stuff.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/explore"
          className="inline-flex items-center gap-2 rounded-full bg-[rgb(245,158,11)] px-6 py-3 font-bold text-[rgb(28,25,23)] transition hover:bg-[rgb(251,191,36)]"
        >
          <Compass className="h-5 w-5" /> Explore Products
        </Link>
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
