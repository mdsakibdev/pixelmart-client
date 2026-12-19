"use client";

import { motion } from "motion/react";

// Privacy Policy — plain-language summary of how PixelMart handles data.
const SECTIONS = [
  {
    title: "What we collect",
    text: "When you register we store your name, email and optional profile photo. When you buy, we store your order details (products, amount, payment status). Card details are handled by Stripe and never touch our servers.",
  },
  {
    title: "How we use it",
    text: "Your data is used to run your account, deliver purchased downloads, show your orders and reviews, calculate seller earnings, and keep the marketplace secure. We do not sell your personal data.",
  },
  {
    title: "Payments",
    text: "Payments are processed by Stripe. PixelMart receives only a payment confirmation and transaction reference from Stripe — never your full card number.",
  },
  {
    title: "AI recommendations",
    text: "When you use the AI Asset Finder, your description is sent to our backend and to Google's Gemini API together with public product information, only to pick matching products. Do not include personal information in AI queries.",
  },
  {
    title: "Cookies and sessions",
    text: "We use a secure session cookie to keep you logged in. Your cart and wishlist are stored in your own browser, separately for each account.",
  },
  {
    title: "Your choices",
    text: "You can update your name and photo from your dashboard profile. To request account deletion or a copy of your data, email abdurrazzaqsakib@gmail.com.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-sm font-bold uppercase tracking-wide text-[rgb(245,158,11)]">
          Privacy Policy
        </p>
        <h1 className="mt-2 text-4xl font-bold text-[rgb(28,25,23)]">
          Your data, handled with care
        </h1>
        <p className="mt-3 text-[rgb(87,83,78)]">
          Last updated: December 2026. This page explains, in plain words,
          what PixelMart collects and why.
        </p>
      </motion.div>
      <div className="mt-10 space-y-5">
        {SECTIONS.map((section, index) => (
          <motion.section
            key={section.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.05 }}
            className="rounded-3xl border border-[rgb(231,224,213)] bg-white p-6 shadow-sm"
          >
            <h2 className="text-lg font-bold text-[rgb(28,25,23)]">
              {section.title}
            </h2>
            <p className="mt-2 leading-relaxed text-[rgb(87,83,78)]">
              {section.text}
            </p>
          </motion.section>
        ))}
      </div>
    </main>
  );
}
