"use client";

import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import type { Product } from "@/types";

// Two marquee rows moving in opposite directions.
// Each row's list is repeated so the loop never shows a gap,
// and the whole track is duplicated once for a seamless -50% loop.
// Hovering a row pauses only THAT row; the other row keeps scrolling.
export default function TrendingMarquee({ products }: { products: Product[] }) {
  const topRow = products.slice(0, 4);
  const bottomRow = products.slice(4, 8);

  return (
    <div className="relative space-y-4 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
      <MarqueeRow products={topRow} direction="left" duration="55s" />
      <MarqueeRow products={bottomRow} direction="right" duration="65s" />
    </div>
  );
}

function MarqueeRow({
  products,
  direction,
  duration,
}: {
  products: Product[];
  direction: "left" | "right";
  duration: string;
}) {
  // repeat the set 3x so one half of the track is wider than the screen
  const set = [...products, ...products, ...products];
  const track = [...set, ...set];

  return (
    <div className="group overflow-hidden">
      <div
        className={`flex w-max gap-4 pr-4 group-hover:[animation-play-state:paused] ${
          direction === "left"
            ? "animate-[marquee-left_linear_infinite]"
            : "animate-[marquee-right_linear_infinite]"
        }`}
        style={{ animationDuration: duration }}
      >
        {track.map((product, index) => (
          <SmallCard key={`${product._id}-${index}`} product={product} />
        ))}
      </div>
    </div>
  );
}

function SmallCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/products/${product._id}`}
      className="block w-[240px] shrink-0 overflow-hidden rounded-2xl border border-[rgb(231,224,213)] bg-white shadow-sm transition-shadow hover:shadow-lg hover:shadow-[rgb(67,56,202)]/10"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={product.thumbnail}
          alt={product.name}
          fill
          sizes="240px"
          className="object-cover"
        />
        <span className="absolute right-2.5 top-2.5 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-[rgb(67,56,202)] backdrop-blur">
          {product.fileType}
        </span>
      </div>
      <div className="p-3.5">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-[rgb(67,56,202)]">
          {product.category}
        </p>
        <p className="mt-0.5 truncate text-sm font-semibold text-[rgb(28,25,23)]">
          {product.name}
        </p>
        <div className="mt-2 flex items-center justify-between">
          <span className="font-bold text-[rgb(28,25,23)]">
            ${product.price}
            {product.oldPrice && (
              <span className="ml-1.5 text-xs font-normal text-[rgb(168,162,158)] line-through">
                ${product.oldPrice}
              </span>
            )}
          </span>
          <span className="flex items-center gap-1 text-xs font-medium text-[rgb(68,64,60)]">
            <Star className="h-3.5 w-3.5 fill-[rgb(245,158,11)] text-[rgb(245,158,11)]" />
            {product.rating.toFixed(1)} · {product.totalSales} sales
          </span>
        </div>
      </div>
    </Link>
  );
}
