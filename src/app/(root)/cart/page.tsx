"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, Download, ShieldCheck, ShoppingCart, Trash2 } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { useSession } from "@/lib/auth-client";

export default function CartPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { items, removeFromCart, subtotal, discount, total } = useCart();

  function handleCheckout() {
    if (!session) {
      toast.info("Please log in to checkout");
      router.push("/login?callbackUrl=/cart");
      return;
    }
    router.push("/checkout");
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[rgb(238,242,255)] text-[rgb(67,56,202)]">
          <ShoppingCart className="h-9 w-9" />
        </span>
        <h1 className="mt-6 text-3xl font-bold text-[rgb(28,25,23)]">
          Your cart is empty
        </h1>
        <p className="mt-2 text-[rgb(87,83,78)]">
          Browse templates, UI kits, source code and more.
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
        Your Cart{" "}
        <span className="text-lg font-medium text-[rgb(120,113,108)]">
          ({items.length} {items.length === 1 ? "item" : "items"})
        </span>
      </h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex gap-4 rounded-3xl border border-[rgb(231,224,213)] bg-white p-4"
            >
              <Link
                href={`/products/${item.productId}`}
                className="relative h-24 w-32 shrink-0 overflow-hidden rounded-2xl"
              >
                <Image
                  src={item.thumbnail}
                  alt={item.name}
                  fill
                  sizes="128px"
                  className="object-cover"
                />
              </Link>
              <div className="min-w-0 flex-1">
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
              </div>
              <button
                onClick={() => {
                  removeFromCart(item.productId);
                  toast.success("Removed from cart");
                }}
                aria-label="Remove from cart"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[rgb(120,113,108)] transition hover:bg-[rgb(254,226,226)] hover:text-[rgb(220,38,38)]"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          ))}
        </div>

        <div className="h-fit rounded-3xl border border-[rgb(231,224,213)] bg-white p-6 shadow-sm lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-[rgb(28,25,23)]">
            Order Summary
          </h2>
          <div className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[rgb(120,113,108)]">Subtotal</span>
              <span className="font-medium">${subtotal}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between">
                <span className="text-[rgb(120,113,108)]">Discount</span>
                <span className="font-medium text-[rgb(22,163,74)]">
                  -${discount}
                </span>
              </div>
            )}
            <div className="flex justify-between border-t border-[rgb(231,224,213)] pt-2.5 text-base font-bold">
              <span>Total</span>
              <span>${total}</span>
            </div>
          </div>

          <button
            onClick={handleCheckout}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[rgb(67,56,202)] py-3.5 font-semibold text-white transition hover:bg-[rgb(55,48,163)]"
          >
            Proceed to Checkout <ArrowRight className="h-4 w-4" />
          </button>
          <Link
            href="/explore"
            className="mt-3 block text-center text-sm font-semibold text-[rgb(67,56,202)] hover:underline"
          >
            Continue shopping
          </Link>

          <div className="mt-6 space-y-2.5 border-t border-[rgb(231,224,213)] pt-5 text-sm text-[rgb(68,64,60)]">
            <p className="flex items-center gap-2">
              <Download className="h-4 w-4 text-[rgb(67,56,202)]" />
              Instant download after payment
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[rgb(67,56,202)]" />
              Secure payment via Stripe
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
