"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CreditCard, Download, Loader2, ShieldCheck } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { useSession } from "@/lib/auth-client";
import { startCheckout } from "@/lib/api";

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const { items, subtotal, discount, total } = useCart();
  const [paying, setPaying] = useState(false);

  async function handlePay() {
    if (!session) {
      toast.info("Please log in to checkout");
      router.push("/login?callbackUrl=/checkout");
      return;
    }
    setPaying(true);
    try {
      const { url } = await startCheckout(
        items.map((item) => item.productId),
      );
      // Hand over to Stripe's hosted payment page.
      window.location.href = url;
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to start checkout",
      );
      setPaying(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-3xl font-bold text-[rgb(28,25,23)]">
          Nothing to checkout
        </h1>
        <p className="mt-2 text-[rgb(87,83,78)]">Your cart is empty.</p>
        <Link
          href="/explore"
          className="mt-7 inline-block rounded-full bg-[rgb(67,56,202)] px-7 py-3 font-semibold text-white transition hover:bg-[rgb(55,48,163)]"
        >
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-[rgb(28,25,23)]">Checkout</h1>
      <p className="mt-1 text-[rgb(87,83,78)]">
        Review your order, then pay securely with Stripe.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex items-center gap-4 rounded-3xl border border-[rgb(231,224,213)] bg-white p-4"
            >
              <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-2xl">
                <Image
                  src={item.thumbnail}
                  alt={item.name}
                  fill
                  sizes="112px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-bold text-[rgb(28,25,23)]">
                  {item.name}
                </h2>
                <p className="mt-0.5 text-sm text-[rgb(120,113,108)]">
                  by {item.sellerName} · {item.fileType} · instant download
                </p>
              </div>
              <p className="font-bold text-[rgb(28,25,23)]">${item.price}</p>
            </div>
          ))}

          <div className="rounded-3xl border border-[rgb(231,224,213)] bg-white p-6">
            <h2 className="flex items-center gap-2 font-bold text-[rgb(28,25,23)]">
              <CreditCard className="h-5 w-5 text-[rgb(67,56,202)]" />
              Payment method
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[rgb(87,83,78)]">
              You will be redirected to Stripe to pay by card. PixelMart
              never sees or stores your card details.
            </p>
          </div>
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
            onClick={handlePay}
            disabled={paying || isPending}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[rgb(67,56,202)] py-3.5 font-semibold text-white transition hover:bg-[rgb(55,48,163)] disabled:opacity-60"
          >
            {paying ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" /> Redirecting...
              </>
            ) : (
              <>Pay ${total} with Stripe</>
            )}
          </button>

          <div className="mt-6 space-y-2.5 border-t border-[rgb(231,224,213)] pt-5 text-sm text-[rgb(68,64,60)]">
            <p className="flex items-center gap-2">
              <Download className="h-4 w-4 text-[rgb(67,56,202)]" />
              Download unlocks right after payment
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[rgb(67,56,202)]" />
              Payment verified on our server
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
