"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import ProductCard from "@/components/products/product-card";
import { recommendProducts, type AiRecommendResponse } from "@/lib/api";

// AI Asset Finder: the visitor describes what they need in plain
// words, the Express backend asks Gemini to pick from the REAL
// approved catalogue, and we show those product cards with the
// AI's short reason. Loading + error states are handled here.
const EXAMPLES = [
  "A dashboard template for my SaaS startup",
  "UI kit for a mobile app in Figma",
  "Source code to build an online shop",
  "Illustrations for a landing page",
];

export default function AiFinder() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AiRecommendResponse | null>(null);

  async function ask(text: string) {
    const trimmed = text.trim();
    if (trimmed.length < 3) {
      toast.error("Please describe what you are looking for.");
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const data = await recommendProducts(trimmed);
      setResult(data);
      if (!data.recommendations.length) {
        toast.info("No matching products yet. Try different words.");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "AI recommendation failed",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5 }}
        className="overflow-hidden rounded-3xl bg-[rgb(28,25,23)] px-6 py-12 text-center sm:px-12"
      >
        <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-bold text-[rgb(245,158,11)]">
          <Sparkles className="h-4 w-4" /> AI Asset Finder
        </p>
        <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-bold text-white">
          Tell us what you are building.
          <span className="text-[rgb(245,158,11)]"> AI finds the assets.</span>
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-[rgb(214,211,209)]">
          Describe your project in your own words and get matching templates,
          UI kits and source code from real PixelMart creators.
        </p>

        <form
          className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            ask(query);
          }}
        >
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="e.g. I need a portfolio template with dark mode"
            className="flex-1 rounded-full border border-white/20 bg-white/10 px-5 py-3.5 text-white placeholder:text-[rgb(168,162,158)] outline-none focus:border-[rgb(245,158,11)]"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[rgb(245,158,11)] px-7 py-3.5 font-bold text-[rgb(28,25,23)] transition hover:bg-[rgb(251,191,36)] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" /> Thinking...
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" /> Find with AI
              </>
            )}
          </button>
        </form>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              disabled={loading}
              onClick={() => {
                setQuery(example);
                ask(example);
              }}
              className="rounded-full border border-white/20 px-4 py-1.5 text-sm text-[rgb(231,229,228)] transition hover:border-[rgb(245,158,11)] hover:text-white disabled:opacity-60"
            >
              {example}
            </button>
          ))}
        </div>

        {loading && (
          <p className="mt-8 text-sm text-[rgb(214,211,209)]">
            Reading the catalogue and picking the best matches for you...
          </p>
        )}

        {result && result.recommendations.length > 0 && (
          <div className="mt-10 text-left">
            {result.source === "fallback" && result.message && (
              <p className="mb-4 text-center text-sm text-[rgb(245,158,11)]">
                {result.message}
              </p>
            )}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {result.recommendations.map(({ product, reason }, index) => (
                <motion.div
                  key={product._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                >
                  <ProductCard product={product} />
                  <p className="mt-2 flex gap-1.5 px-1 text-sm text-[rgb(214,211,209)]">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[rgb(245,158,11)]" />
                    {reason}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </section>
  );
}
