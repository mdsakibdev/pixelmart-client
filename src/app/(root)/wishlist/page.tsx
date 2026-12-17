"use client";

import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowRight, Heart, ShoppingCart, Trash2 } from "lucide-react";
import { useCart } from "@/context/cart-context";
import type { Product } from "@/types";

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart, isInCart } = useCart();

  if (wishlist.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[rgb(254,226,226)] text-[rgb(239,68,68)]">
          <Heart className="h-9 w-9" />
        </span>
        <h1 className="mt-6 text-3xl font-bold text-[rgb(28,25,23)]">
          Your wishlist is empty
        </h1>
        <p className="mt-2 text-[rgb(87,83,78)]">
          Tap the heart on any product to save it here for later.
        </p>
        <Link
          href="/explore"
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-[rgb(67,56,202)] px-7 py-3 font-semibold text-white transition hover:bg-[rgb(55,48,163)]"
        >
          Explore Products <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-[rgb(28,25,23)]">
        My Wishlist{" "}
        <span className="text-lg font-medium text-[rgb(120,113,108)]">
          ({wishlist.length} {wishlist.length === 1 ? "item" : "items"})
        </span>
      </h1>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {wishlist.map((item) => (
          <div
            key={item.productId}
            className="overflow-hidden rounded-3xl border border-[rgb(231,224,213)] bg-white shadow-sm"
          >
            <Link
              href={`/products/${item.productId}`}
              className="relative block aspect-[4/3] overflow-hidden"
            >
              <Image
                src={item.thumbnail}
                alt={item.name}
                fill
                sizes="(max-width: 768px) 100vw, 25vw"
                className="object-cover"
              />
            </Link>
            <div className="p-4">
              <Link href={`/products/${item.productId}`}>
                <h2 className="truncate font-bold text-[rgb(28,25,23)] hover:text-[rgb(67,56,202)]">
                  {item.name}
                </h2>
              </Link>
              <p className="mt-0.5 text-sm text-[rgb(120,113,108)]">
                by {item.sellerName} · {item.fileType}
              </p>
              <p className="mt-2 font-bold text-[rgb(28,25,23)]">
                ${item.price}
                {item.oldPrice && (
                  <span className="ml-2 text-sm font-normal text-[rgb(168,162,158)] line-through">
                    ${item.oldPrice}
                  </span>
                )}
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => {
                    if (isInCart(item.productId)) {
                      toast.info("Already in your cart");
                      return;
                    }
                    addToCart({
                      _id: item.productId,
                      name: item.name,
                      thumbnail: item.thumbnail,
                      price: item.price,
                      oldPrice: item.oldPrice,
                      sellerName: item.sellerName,
                      fileType: item.fileType,
                    } as Product);
                    toast.success("Added to cart");
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[rgb(67,56,202)] py-2.5 text-sm font-semibold text-white transition hover:bg-[rgb(55,48,163)]"
                >
                  <ShoppingCart className="h-4 w-4" /> Add to Cart
                </button>
                <button
                  onClick={() => {
                    toggleWishlist({ _id: item.productId } as Product);
                    toast.success("Removed from wishlist");
                  }}
                  aria-label="Remove from wishlist"
                  className="flex w-11 items-center justify-center rounded-full border border-[rgb(231,224,213)] text-[rgb(120,113,108)] transition hover:border-[rgb(239,68,68)] hover:text-[rgb(239,68,68)]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
