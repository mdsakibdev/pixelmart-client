"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  BadgePercent,
  Download,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
} from "lucide-react";

// About PixelMart — what the marketplace is and how it works.
const VALUES = [
  {
    icon: Download,
    title: "Instant digital delivery",
    text: "Pay once through Stripe and download your files immediately from your buyer dashboard. No shipping, no waiting.",
  },
  {
    icon: BadgePercent,
    title: "Creators keep 90%",
    text: "Sellers earn 90% of every sale. PixelMart takes a simple 10% platform commission — no hidden fees.",
  },
  {
    icon: ShieldCheck,
    title: "Reviewed products",
    text: "Every product is checked by our admin team before it goes live, and only verified buyers can leave reviews.",
  },
  {
    icon: Sparkles,
    title: "AI that helps you find",
    text: "Describe your project in plain words and our AI finder matches you with real products from the catalogue.",
  },
];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-3xl text-center"
      >
        <p className="text-sm font-bold uppercase tracking-wide text-[rgb(245,158,11)]">
          About PixelMart
        </p>
        <h1 className="mt-2 text-4xl font-bold text-[rgb(28,25,23)]">
          Buy once. Create forever.
        </h1>
        <p className="mt-5 text-lg text-[rgb(87,83,78)]">
          PixelMart is a digital product marketplace where independent
          creators sell website templates, UI kits, source code, graphics,
          e-books and presentation templates — and buyers download them
          instantly after a secure Stripe payment.
        </p>
      </motion.div>

      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {VALUES.map((value, index) => (
          <motion.div
            key={value.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.08 }}
            className="rounded-3xl border border-[rgb(231,224,213)] bg-white p-6 shadow-sm"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[rgb(238,242,255)] text-[rgb(67,56,202)]">
              <value.icon className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-[rgb(28,25,23)]">
              {value.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[rgb(87,83,78)]">
              {value.text}
            </p>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mt-14 rounded-3xl bg-[rgb(67,56,202)] px-6 py-12 text-center sm:px-12"
      >
        <Users className="mx-auto h-10 w-10 text-[rgb(245,158,11)]" />
        <h2 className="mt-4 text-3xl font-bold text-white">
          Made by creators, for creators
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-[rgb(224,231,255)]">
          Whether you are launching a startup, designing an app or learning
          to code, there is a PixelMart product that saves you weeks of work.
          And if you create digital products yourself, open a store and keep
          90% of every sale.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/explore"
            className="rounded-full bg-[rgb(245,158,11)] px-7 py-3 font-bold text-[rgb(28,25,23)] transition hover:bg-[rgb(251,191,36)]"
          >
            Explore Products
          </Link>
          <Link
            href="/become-seller"
            className="inline-flex items-center gap-2 rounded-full border border-white/40 px-7 py-3 font-bold text-white transition hover:bg-white/10"
          >
            <Store className="h-5 w-5" /> Become a Seller
          </Link>
        </div>
      </motion.div>
    </main>
  );
}
