"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Download, Search, ShieldCheck, Sparkles } from "lucide-react";
import type { Product } from "@/types";

const popularSearches = ["UI Kit", "Next.js", "Figma", "E-book", "Template"];

export default function Hero({ products }: { products: Product[] }) {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const query = keyword.trim();
    router.push(query ? `/explore?search=${encodeURIComponent(query)}` : "/explore");
  }

  return (
    <section className="relative overflow-hidden">
      {/* gradient mesh + grid background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[rgb(238,242,255)] via-[rgb(250,247,242)] to-[rgb(254,243,199)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(67,56,202,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(67,56,202,0.05)_1px,transparent_1px)] bg-[size:44px_44px]" />
      <motion.div
        animate={{ y: [0, -20, 0], x: [0, 14, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[rgb(245,158,11)]/20 blur-3xl"
      />
      <motion.div
        animate={{ y: [0, 20, 0], x: [0, -14, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -left-24 top-40 h-80 w-80 rounded-full bg-[rgb(67,56,202)]/15 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[rgb(67,56,202)]/20 bg-white/70 px-4 py-1.5 text-sm font-medium text-[rgb(67,56,202)] backdrop-blur">
            <Sparkles className="h-4 w-4 text-[rgb(245,158,11)]" />
            12,000+ digital products from creators
          </span>

          <h1 className="mt-6 text-5xl font-bold leading-[1.05] text-[rgb(28,25,23)] sm:text-6xl">
            Buy once.
            <br />
            <span className="bg-gradient-to-r from-[rgb(67,56,202)] to-[rgb(124,58,237)] bg-clip-text text-transparent">
              Create forever.
            </span>
          </h1>

          <p className="mt-5 max-w-lg text-lg leading-relaxed text-[rgb(87,83,78)]">
            Templates, UI kits, source code, graphics and e-books from
            independent creators. Purchase in seconds, download instantly.
          </p>

          <form
            onSubmit={handleSearch}
            className="mt-8 flex max-w-lg items-center gap-2 rounded-full border border-[rgb(231,224,213)] bg-white p-2 shadow-lg shadow-[rgb(67,56,202)]/10"
          >
            <Search className="ml-3 h-5 w-5 shrink-0 text-[rgb(120,113,108)]" />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Search templates, UI kits, creators..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-[rgb(168,162,158)]"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-[rgb(67,56,202)] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[rgb(55,48,163)]"
            >
              Search
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-[rgb(120,113,108)]">Popular:</span>
            {popularSearches.map((term) => (
              <Link
                key={term}
                href={`/explore?search=${encodeURIComponent(term)}`}
                className="rounded-full border border-[rgb(231,224,213)] bg-white/70 px-3 py-1 font-medium text-[rgb(68,64,60)] backdrop-blur transition hover:border-[rgb(67,56,202)]/40 hover:text-[rgb(67,56,202)]"
              >
                {term}
              </Link>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-[rgb(68,64,60)]">
            <span className="flex items-center gap-1.5">
              <Download className="h-4 w-4 text-[rgb(67,56,202)]" />
              Instant download
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[rgb(67,56,202)]" />
              Secure payment
            </span>
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-[rgb(245,158,11)]" />
              Lifetime updates
            </span>
          </div>
        </motion.div>

        {/* visual preview of digital asset types */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.15, ease: "easeOut" }}
          className="relative hidden lg:block"
        >
          <div className="overflow-hidden rounded-3xl border border-white/60 bg-white/70 shadow-2xl shadow-[rgb(67,56,202)]/15 backdrop-blur">
            <div className="flex items-center gap-2 border-b border-[rgb(231,224,213)] px-5 py-3">
              <span className="h-3 w-3 rounded-full bg-[rgb(239,68,68)]" />
              <span className="h-3 w-3 rounded-full bg-[rgb(245,158,11)]" />
              <span className="h-3 w-3 rounded-full bg-[rgb(34,197,94)]" />
              <span className="ml-3 rounded-md bg-[rgb(250,247,242)] px-3 py-1 text-xs text-[rgb(120,113,108)]">
                pixelmart.com/explore
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4 p-5">
              {products.slice(0, 4).map((product) => (
                <Link
                  key={product._id}
                  href={`/products/${product._id}`}
                  className="group overflow-hidden rounded-2xl bg-white shadow-sm"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image
                      src={product.thumbnail}
                      alt={product.name}
                      fill
                      sizes="300px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3">
                    <p className="truncate text-sm font-semibold text-[rgb(28,25,23)]">
                      {product.name}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[rgb(67,56,202)]">
                      ${product.price}
                      {product.oldPrice && (
                        <span className="ml-2 text-xs font-normal text-[rgb(168,162,158)] line-through">
                          ${product.oldPrice}
                        </span>
                      )}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -left-6 top-16 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-xl"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[rgb(238,242,255)] text-[rgb(67,56,202)]">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-[rgb(28,25,23)]">
                AI Asset Finder
              </p>
              <p className="text-xs text-[rgb(120,113,108)]">
                Describe it, we find it
              </p>
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -right-4 bottom-10 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-xl"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[rgb(220,252,231)] text-[rgb(22,163,74)]">
              <Download className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-[rgb(28,25,23)]">
                Instant download
              </p>
              <p className="text-xs text-[rgb(120,113,108)]">
                Ready right after payment
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
