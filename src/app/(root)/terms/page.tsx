"use client";

import { motion } from "motion/react";

// Terms & Conditions — the marketplace rules for buyers and sellers.
const SECTIONS = [
  {
    title: "Accounts",
    text: "You need an account to buy or sell. Keep your password private; activity from your account is your responsibility. Admins may block accounts that abuse the platform.",
  },
  {
    title: "Buying digital products",
    text: "Prices are shown in USD and paid securely through Stripe. After payment, downloads are available instantly in your buyer dashboard. Because products are digital, all sales are final once downloaded, unless the file is broken or not as described — contact support in that case.",
  },
  {
    title: "Licence",
    text: "Buying a product gives you a licence to use it in your own projects. You may not resell, redistribute or share the original files as your own product.",
  },
  {
    title: "Selling on PixelMart",
    text: "Sellers must own the rights to everything they upload. New products are reviewed by admins before going live. PixelMart keeps a 10% platform commission; sellers earn 90% of each successful sale.",
  },
  {
    title: "Reviews",
    text: "Only verified buyers can review a product, one review per purchase. Sellers cannot review their own products. Admins may remove reviews that are abusive or fake, with a recorded reason.",
  },
  {
    title: "Fair use",
    text: "Do not attempt to bypass payment, access other users' downloads, upload malware, or misrepresent products. Violations can lead to product removal and account blocking.",
  },
];

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-sm font-bold uppercase tracking-wide text-[rgb(245,158,11)]">
          Terms &amp; Conditions
        </p>
        <h1 className="mt-2 text-4xl font-bold text-[rgb(28,25,23)]">
          The rules, in plain words
        </h1>
        <p className="mt-3 text-[rgb(87,83,78)]">
          Last updated: December 2026. By using PixelMart you agree to these
          terms.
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
