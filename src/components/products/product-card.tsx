"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { Star } from "lucide-react";
import type { Product } from "@/types";

export default function ProductCard({ product }: { product: Product }) {
  const discount = product.oldPrice
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[rgb(231,224,213)] bg-white shadow-sm transition-shadow hover:shadow-xl hover:shadow-[rgb(67,56,202)]/10"
    >
      <Link href={`/products/${product._id}`} className="relative block aspect-[4/3] overflow-hidden">
        <Image
          src={product.thumbnail}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-[rgb(245,158,11)] px-2.5 py-1 text-xs font-bold text-[rgb(28,25,23)]">
            -{discount}%
          </span>
        )}
        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-[rgb(67,56,202)] backdrop-blur">
          {product.fileType}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-[rgb(67,56,202)]">
          {product.category}
        </p>
        <Link href={`/products/${product._id}`}>
          <h3 className="mt-1.5 line-clamp-2 text-base font-bold leading-snug text-[rgb(28,25,23)] transition-colors group-hover:text-[rgb(67,56,202)]">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1 text-sm text-[rgb(120,113,108)]">
          by {product.sellerName}
        </p>

        <div className="mt-3 flex items-center gap-1.5 text-sm">
          <Star className="h-4 w-4 fill-[rgb(245,158,11)] text-[rgb(245,158,11)]" />
          <span className="font-semibold text-[rgb(28,25,23)]">
            {product.rating.toFixed(1)}
          </span>
          <span className="text-[rgb(120,113,108)]">
            ({product.reviewCount} reviews · {product.totalSales} sales)
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between pt-4">
          <div>
            {product.oldPrice && (
              <span className="mr-2 text-sm text-[rgb(168,162,158)] line-through">
                ${product.oldPrice}
              </span>
            )}
            <span className="text-xl font-bold text-[rgb(28,25,23)]">
              ${product.price}
            </span>
          </div>
          <Link
            href={`/products/${product._id}`}
            className="rounded-full bg-[rgb(238,242,255)] px-4 py-2 text-sm font-semibold text-[rgb(67,56,202)] transition-colors hover:bg-[rgb(67,56,202)] hover:text-white"
          >
            View Details
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
