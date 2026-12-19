import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Hero from "@/components/home/hero";
import ProductCard from "@/components/products/product-card";
import TrendingMarquee from "@/components/home/trending-marquee";
import HomeSections from "@/components/home/home-sections";
import AiFinder from "@/components/home/ai-finder";
import {
  getCategories,
  getCreators,
  getFeaturedProducts,
  getLatestReviews,
  getTrendingProducts,
} from "@/lib/api";

// Home page is a Server Component: it calls the Express API on the
// server, gets real products from MongoDB, then sends ready HTML
// to the browser. No loading spinner needed for the first paint.
export default async function HomePage() {
  // allSettled, not all: if the Express server is cold-starting
  // and one call fails, the rest of the home page must still
  // open. A failed section shows empty for that visit instead
  // of crashing the whole page into the error screen.
  const [featuredR, trendingR, categoriesR, creatorsR, reviewsR] =
    await Promise.allSettled([
      getFeaturedProducts(),
      getTrendingProducts(),
      getCategories(),
      getCreators(),
      // Reviews are optional on the home page: if none exist yet,
      // the section simply does not show. Never fake reviews.
      getLatestReviews(),
    ]);
  const featured = featuredR.status === "fulfilled" ? featuredR.value : [];
  const trending = trendingR.status === "fulfilled" ? trendingR.value : [];
  const categories =
    categoriesR.status === "fulfilled" ? categoriesR.value : [];
  const creators = creatorsR.status === "fulfilled" ? creatorsR.value : [];
  const reviews = reviewsR.status === "fulfilled" ? reviewsR.value : [];

  return (
    <>
      <Hero products={featured} />

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-3">
          {categories.map((category) => (
            <Link
              key={category._id}
              href={`/explore?category=${encodeURIComponent(category.name)}`}
              className="rounded-full border border-[rgb(231,224,213)] bg-white px-5 py-2.5 text-sm font-semibold text-[rgb(68,64,60)] shadow-sm transition hover:border-[rgb(67,56,202)] hover:bg-[rgb(67,56,202)] hover:text-white"
            >
              {category.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-[rgb(245,158,11)]">
              Handpicked for you
            </p>
            <h2 className="mt-1 text-3xl font-bold text-[rgb(28,25,23)]">
              Featured Products
            </h2>
          </div>
          <Link
            href="/explore"
            className="hidden items-center gap-1.5 text-sm font-semibold text-[rgb(67,56,202)] hover:gap-2.5 sm:flex"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* Trending Products — two marquee rows, opposite directions */}
      <section className="overflow-hidden bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-[rgb(245,158,11)]">
                Most loved by buyers
              </p>
              <h2 className="mt-1 text-3xl font-bold text-[rgb(28,25,23)]">
                Trending Products
              </h2>
            </div>
            <Link
              href="/explore?sort=popular"
              className="hidden items-center gap-1.5 text-sm font-semibold text-[rgb(67,56,202)] hover:gap-2.5 sm:flex"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-10">
          <TrendingMarquee products={trending} />
        </div>
      </section>

      {/* AI product finder (Step 11) */}
      <AiFinder />

      {/* Featured Creators, Why Choose, How It Works, Seller banner */}
      <HomeSections creators={creators} reviews={reviews} />
    </>
  );
}
