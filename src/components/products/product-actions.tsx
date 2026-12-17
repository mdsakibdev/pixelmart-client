"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Download, Heart, ShieldCheck, ShoppingCart, Zap } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { useCart } from "@/context/cart-context";
import type { Product } from "@/types";

// Gallery + buy actions need clicks, so this part is a Client
// Component. The page around it stays a Server Component.
export function ProductGallery({ product }: { product: Product }) {
  const images = [product.thumbnail, ...product.previewImages].filter(Boolean);
  const [active, setActive] = useState(0);

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[rgb(231,224,213)] bg-white">
        <Image
          src={images[active]}
          alt={product.name}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
          priority
        />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-3">
          {images.map((image, index) => (
            <button
              key={index}
              onClick={() => setActive(index)}
              className={`relative h-20 w-24 overflow-hidden rounded-2xl border-2 transition ${
                active === index
                  ? "border-[rgb(67,56,202)]"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <Image src={image} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProductActions({ product }: { product: Product }) {
  const router = useRouter();
  const { data: session } = useSession();
  const { addToCart, isInCart, toggleWishlist, isInWishlist } = useCart();
  const discount = product.oldPrice
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;

  // Guests must log in before buying. After login they come back
  // to this same product page through callbackUrl.
  function requireLogin() {
    if (session) return false;
    toast.info("Please log in to continue");
    router.push(`/login?callbackUrl=/products/${product._id}`);
    return true;
  }

  function handleBuyNow() {
    if (requireLogin()) return;
    addToCart(product);
    router.push("/cart");
  }

  function handleAddToCart() {
    if (requireLogin()) return;
    if (isInCart(product._id)) {
      toast.info("Already in your cart");
      return;
    }
    addToCart(product);
    toast.success("Added to cart");
  }

  return (
    <div className="rounded-3xl border border-[rgb(231,224,213)] bg-white p-6 shadow-sm">
      <div className="flex items-end gap-3">
        <span className="text-4xl font-bold text-[rgb(28,25,23)]">
          ${product.price}
        </span>
        {product.oldPrice && (
          <>
            <span className="pb-1 text-lg text-[rgb(168,162,158)] line-through">
              ${product.oldPrice}
            </span>
            <span className="mb-1.5 rounded-full bg-[rgb(245,158,11)] px-2.5 py-0.5 text-xs font-bold text-[rgb(28,25,23)]">
              Save {discount}%
            </span>
          </>
        )}
      </div>

      <div className="mt-5 space-y-2.5 text-sm">
        <div className="flex justify-between">
          <span className="text-[rgb(120,113,108)]">Subtotal</span>
          <span className="font-medium">${product.oldPrice || product.price}</span>
        </div>
        {product.oldPrice && (
          <div className="flex justify-between">
            <span className="text-[rgb(120,113,108)]">Discount</span>
            <span className="font-medium text-[rgb(22,163,74)]">
              -${product.oldPrice - product.price}
            </span>
          </div>
        )}
        <div className="flex justify-between border-t border-[rgb(231,224,213)] pt-2.5 text-base font-bold">
          <span>Total</span>
          <span>${product.price}</span>
        </div>
      </div>

      <button
        onClick={handleBuyNow}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[rgb(67,56,202)] py-3.5 font-semibold text-white transition hover:bg-[rgb(55,48,163)]"
      >
        <Zap className="h-5 w-5" /> Buy Now
      </button>
      <div className="mt-3 flex gap-3">
        <button
          onClick={handleAddToCart}
          className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[rgb(67,56,202)] py-3 font-semibold text-[rgb(67,56,202)] transition hover:bg-[rgb(238,242,255)]"
        >
          <ShoppingCart className="h-5 w-5" /> Add to Cart
        </button>
        <button
          onClick={() => {
            if (requireLogin()) return;
            const added = toggleWishlist(product);
            toast.success(added ? "Saved to wishlist" : "Removed from wishlist");
          }}
          aria-label="Toggle wishlist"
          className={`flex w-12 items-center justify-center rounded-full border transition ${
            isInWishlist(product._id)
              ? "border-[rgb(239,68,68)] bg-[rgb(254,226,226)] text-[rgb(239,68,68)]"
              : "border-[rgb(231,224,213)] text-[rgb(120,113,108)] hover:border-[rgb(239,68,68)] hover:text-[rgb(239,68,68)]"
          }`}
        >
          <Heart
            className={`h-5 w-5 ${isInWishlist(product._id) ? "fill-[rgb(239,68,68)]" : ""}`}
          />
        </button>
      </div>

      <div className="mt-6 space-y-2.5 border-t border-[rgb(231,224,213)] pt-5 text-sm text-[rgb(68,64,60)]">
        <p className="flex items-center gap-2">
          <Download className="h-4 w-4 text-[rgb(67,56,202)]" />
          Instant download after payment
        </p>
        <p className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[rgb(67,56,202)]" />
          Secure payment, lifetime access
        </p>
      </div>
    </div>
  );
}
