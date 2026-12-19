import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Star } from "lucide-react";
import ProductCard from "@/components/products/product-card";
import {
  ProductActions,
  ProductGallery,
} from "@/components/products/product-actions";
import { getProduct, getProducts } from "@/lib/api";
import ProductReviews from "@/components/products/product-reviews";

// Server Component: the product id comes from the URL, the page
// asks Express for that one product, then renders ready HTML.
export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // getProduct returns null if the product does not exist or
  // the server could not answer (cold start) — show the
  // Not Found page instead of crashing.
  const product = await getProduct(id);
  if (!product) {
    notFound();
  }

  const related = await getProducts({
    category: product.category,
    limit: 4,
  }).then((result) =>
    result.products.filter((item) => item._id !== product._id).slice(0, 3),
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="flex items-center gap-1.5 text-sm text-[rgb(120,113,108)]">
        <Link href="/" className="hover:text-[rgb(67,56,202)]">
          Home
        </Link>
        <ChevronRight className="h-4 w-4" />
        <Link href="/explore" className="hover:text-[rgb(67,56,202)]">
          Explore
        </Link>
        <ChevronRight className="h-4 w-4" />
        <Link
          href={`/explore?category=${encodeURIComponent(product.category)}`}
          className="hover:text-[rgb(67,56,202)]"
        >
          {product.category}
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="truncate font-medium text-[rgb(28,25,23)]">
          {product.name}
        </span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          <ProductGallery product={product} />

          <div className="mt-10">
            <h2 className="text-2xl font-bold text-[rgb(28,25,23)]">
              About this product
            </h2>
            <p className="mt-3 leading-relaxed text-[rgb(87,83,78)]">
              {product.description}
            </p>

            <div className="mt-6 grid gap-4 rounded-3xl border border-[rgb(231,224,213)] bg-white p-6 sm:grid-cols-2">
              <Detail label="Category" value={product.category} />
              <Detail label="File type" value={product.fileType} />
              <Detail label="File size" value={product.fileSize} />
              <Detail label="Software" value={product.software} />
              <Detail
                label="Last updated"
                value={new Date(product.updatedAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              />
              <Detail label="Total sales" value={String(product.totalSales)} />
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/explore?search=${encodeURIComponent(tag)}`}
                  className="rounded-full bg-[rgb(238,242,255)] px-3.5 py-1.5 text-sm font-medium text-[rgb(67,56,202)] transition hover:bg-[rgb(67,56,202)] hover:text-white"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-[rgb(67,56,202)]">
            {product.category}
          </p>
          <h1 className="mt-1.5 text-3xl font-bold leading-tight text-[rgb(28,25,23)]">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="flex items-center gap-1.5">
              <Star className="h-4 w-4 fill-[rgb(245,158,11)] text-[rgb(245,158,11)]" />
              {product.reviewCount > 0 ? (
                <>
                  <span className="font-semibold">{product.rating.toFixed(1)}</span>
                  <span className="text-[rgb(120,113,108)]">
                    ({product.reviewCount} reviews)
                  </span>
                </>
              ) : (
                <span className="text-[rgb(120,113,108)]">No ratings yet</span>
              )}
            </span>
            <span className="text-[rgb(120,113,108)]">
              {product.totalSales} sales
            </span>
          </div>

          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-[rgb(231,224,213)] bg-white p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[rgb(67,56,202)] text-lg font-bold text-white">
              {product.sellerName.charAt(0)}
            </span>
            <div>
              <p className="text-xs text-[rgb(120,113,108)]">Created by</p>
              <p className="font-semibold text-[rgb(28,25,23)]">
                {product.sellerName}
              </p>
            </div>
          </div>

          <div className="mt-5 lg:sticky lg:top-24">
            <ProductActions product={product} />
          </div>
        </div>
      </div>

      <ProductReviews productId={product._id} />

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-[rgb(28,25,23)]">
            You may also like
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-[rgb(120,113,108)]">
        {label}
      </p>
      <p className="mt-0.5 font-medium text-[rgb(28,25,23)]">{value}</p>
    </div>
  );
}
