"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Download, Search, ShieldCheck, Sparkles, Star } from "lucide-react";
import type { Product } from "@/types";

const popularSearches = ["UI Kit", "Next.js", "Figma", "E-book", "Template"];

// Split hero like ThemeForest: text + search on the left, a bounded
// cluster of three product cards on the right over one soft circle.
// Cards are offset (staggered), not rotated, and kept clear of the text.
export default function Hero({ products }: { products: Product[] }) {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const query = keyword.trim();
    router.push(query ? `/explore?search=${encodeURIComponent(query)}` : "/explore");
  }

  const cluster = products.slice(0, 3);

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[rgb(238,242,255)] via-[rgb(250,247,242)] to-[rgb(254,243,199)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(67,56,202,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(67,56,202,0.04)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_80%_70%_at_50%_0%,black,transparent)]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[rgb(67,56,202)]/20 bg-white px-4 py-1.5 text-sm font-medium text-[rgb(67,56,202)] shadow-sm">
            <Sparkles className="h-4 w-4 text-[rgb(245,158,11)]" />
            12,000+ digital products from independent creators
          </span>

          <h1 className="mt-6 text-5xl font-bold leading-[1.05] text-[rgb(28,25,23)] sm:text-6xl">
            Buy once.
            <br />
            <span className="relative whitespace-nowrap text-[rgb(67,56,202)]">
              Create forever.
              <svg
                viewBox="0 0 300 12"
                className="absolute -bottom-2 left-0 w-full"
                fill="none"
              >
                <path
                  d="M3 9C60 3 180 3 297 8"
                  stroke="rgb(245,158,11)"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-relaxed text-[rgb(87,83,78)]">
            Templates, UI kits, source code, graphics and e-books from
            independent creators. Purchase in seconds, download instantly.
          </p>

          <form
            onSubmit={handleSearch}
            className="mt-8 flex max-w-lg items-center gap-2 rounded-full border border-[rgb(231,224,213)] bg-white p-2 shadow-xl shadow-[rgb(67,56,202)]/10"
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
              className="shrink-0 rounded-full bg-[rgb(67,56,202)] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[rgb(55,48,163)]"
            >
              Search
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-[rgb(120,113,108)]">Popular:</span>
            {popularSearches.map((term) => (
              <Link
                key={term}
                href={`/explore?search=${encodeURIComponent(term)}`}
                className="rounded-full border border-[rgb(231,224,213)] bg-white px-3.5 py-1.5 font-medium text-[rgb(68,64,60)] transition hover:border-[rgb(67,56,202)] hover:text-[rgb(67,56,202)]"
              >
                {term}
              </Link>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap gap-x-7 gap-y-2 text-sm font-medium text-[rgb(68,64,60)]">
            <span className="flex items-center gap-1.5">
              <Download className="h-4 w-4 text-[rgb(67,56,202)]" />
              Instant download
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[rgb(67,56,202)]" />
              Secure payment
            </span>
            <span className="flex items-center gap-1.5">
              <Star className="h-4 w-4 fill-[rgb(245,158,11)] text-[rgb(245,158,11)]" />
              4.9 average rating
            </span>
          </div>
        </motion.div>

        {/* bounded card cluster over one soft circle, ThemeForest-style */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.15, ease: "easeOut" }}
          className="relative mx-auto hidden h-[480px] w-full max-w-[560px] lg:block"
        >
          <div className="absolute left-1/2 top-1/2 h-[430px] w-[430px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[rgb(224,231,255)]" />
          <div className="absolute left-1/2 top-1/2 h-[430px] w-[430px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-[rgb(67,56,202)]/20" />

          {cluster[0] && (
            <ClusterCard
              product={cluster[0]}
              className="left-0 top-16 w-[300px]"
              delay={0}
            />
          )}
          {cluster[1] && (
            <ClusterCard
              product={cluster[1]}
              className="right-0 top-0 w-[270px]"
              delay={0.15}
            />
          )}
          {cluster[2] && (
            <ClusterCard
              product={cluster[2]}
              className="bottom-0 right-10 w-[290px]"
              delay={0.3}
            />
          )}
        </motion.div>
      </div>
    </section>
  );
}

function ClusterCard({
  product,
  className,
  delay,
}: {
  product: Product;
  className: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay, ease: "easeOut" }}
      className={`absolute ${className}`}
    >
      <Link
        href={`/products/${product._id}`}
        className="block overflow-hidden rounded-2xl border border-[rgb(231,224,213)] bg-white shadow-2xl shadow-[rgb(67,56,202)]/15 transition-transform hover:-translate-y-1"
      >
        <div className="relative aspect-[16/10] overflow-hidden">
          <Image
            src={product.thumbnail}
            alt={product.name}
            fill
            sizes="300px"
            className="object-cover"
          />
        </div>
        <div className="flex items-center justify-between gap-3 p-3.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[rgb(28,25,23)]">
              {product.name}
            </p>
            <p className="text-xs text-[rgb(120,113,108)]">
              by {product.sellerName}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-[rgb(238,242,255)] px-3 py-1 text-sm font-bold text-[rgb(67,56,202)]">
            ${product.price}
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
