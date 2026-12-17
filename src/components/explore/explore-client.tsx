"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, Star } from "lucide-react";
import ProductCard from "@/components/products/product-card";
import { getCategories, getProducts, type ProductsResponse } from "@/lib/api";
import type { Category } from "@/types";

const fileTypes = ["ZIP", "FIG", "PDF", "SVG", "PNG", "MP4"];
const sortOptions = [
  { value: "newest", label: "Recently added" },
  { value: "popular", label: "Best selling" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
];

// The URL is the single source of truth for filters.
// Changing a filter updates the URL, then the effect below reads
// the URL and asks the backend for matching products. That is why
// the hero search link (/explore?search=...) works automatically.
export default function ExploreClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const fileType = searchParams.get("fileType") || "";
  const rating = searchParams.get("rating") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const sort = searchParams.get("sort") || "newest";
  const page = Number(searchParams.get("page") || 1);

  const [data, setData] = useState<ProductsResponse | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState(search);
  const [minInput, setMinInput] = useState(minPrice);
  const [maxInput, setMaxInput] = useState(maxPrice);

  useEffect(() => {
    let ignore = false;
    getCategories().then((result) => {
      if (!ignore) setCategories(result);
    });
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    let ignore = false;
    getProducts({
      search,
      category,
      fileType,
      rating,
      minPrice,
      maxPrice,
      sort,
      page,
      limit: 9,
    })
      .then((result) => {
        if (!ignore) {
          setData(result);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [search, category, fileType, rating, minPrice, maxPrice, sort, page]);

  function updateParams(changes: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(changes).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
    if (!("page" in changes)) params.delete("page");
    setLoading(true);
    router.push(`/explore?${params.toString()}`);
  }

  function clearFilters() {
    setSearchInput("");
    setMinInput("");
    setMaxInput("");
    setLoading(true);
    router.push("/explore");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-[rgb(28,25,23)]">
        Explore Products
      </h1>
      <p className="mt-1 text-[rgb(87,83,78)]">
        {data ? `${data.total} products found` : "Loading products..."}
        {search && (
          <>
            {" "}
            for <span className="font-semibold">“{search}”</span>
          </>
        )}
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* Filters */}
        <aside className="h-fit rounded-3xl border border-[rgb(231,224,213)] bg-white p-5 lg:sticky lg:top-24">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-bold text-[rgb(28,25,23)]">
              <SlidersHorizontal className="h-4 w-4 text-[rgb(67,56,202)]" />
              Filters
            </h2>
            <button
              onClick={clearFilters}
              className="text-sm font-medium text-[rgb(67,56,202)] hover:underline"
            >
              Clear all
            </button>
          </div>

          <div className="mt-5">
            <h3 className="text-sm font-bold text-[rgb(28,25,23)]">Category</h3>
            <div className="mt-2 space-y-1">
              <FilterButton
                label="All categories"
                active={!category}
                onClick={() => updateParams({ category: "" })}
              />
              {categories.map((item) => (
                <FilterButton
                  key={item._id}
                  label={item.name}
                  active={category === item.name}
                  onClick={() => updateParams({ category: item.name })}
                />
              ))}
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-bold text-[rgb(28,25,23)]">
              Price range ($)
            </h3>
            <div className="mt-2 flex items-center gap-2">
              <input
                type="number"
                value={minInput}
                onChange={(e) => setMinInput(e.target.value)}
                placeholder="Min"
                className="w-full rounded-xl border border-[rgb(231,224,213)] px-3 py-2 text-sm outline-none focus:border-[rgb(67,56,202)]"
              />
              <span className="text-[rgb(168,162,158)]">–</span>
              <input
                type="number"
                value={maxInput}
                onChange={(e) => setMaxInput(e.target.value)}
                placeholder="Max"
                className="w-full rounded-xl border border-[rgb(231,224,213)] px-3 py-2 text-sm outline-none focus:border-[rgb(67,56,202)]"
              />
            </div>
            <button
              onClick={() =>
                updateParams({ minPrice: minInput, maxPrice: maxInput })
              }
              className="mt-2 w-full rounded-xl bg-[rgb(238,242,255)] py-2 text-sm font-semibold text-[rgb(67,56,202)] transition hover:bg-[rgb(67,56,202)] hover:text-white"
            >
              Apply price
            </button>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-bold text-[rgb(28,25,23)]">Rating</h3>
            <div className="mt-2 space-y-1">
              <FilterButton
                label="Any rating"
                active={!rating}
                onClick={() => updateParams({ rating: "" })}
              />
              {["4.5", "4.7", "4.9"].map((value) => (
                <button
                  key={value}
                  onClick={() => updateParams({ rating: value })}
                  className={`flex w-full items-center gap-1.5 rounded-xl px-3 py-2 text-left text-sm transition ${
                    rating === value
                      ? "bg-[rgb(67,56,202)] font-semibold text-white"
                      : "text-[rgb(68,64,60)] hover:bg-[rgb(250,247,242)]"
                  }`}
                >
                  <Star className="h-4 w-4 fill-[rgb(245,158,11)] text-[rgb(245,158,11)]" />
                  {value} & up
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-bold text-[rgb(28,25,23)]">File type</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                onClick={() => updateParams({ fileType: "" })}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  !fileType
                    ? "bg-[rgb(67,56,202)] text-white"
                    : "bg-[rgb(250,247,242)] text-[rgb(68,64,60)] hover:bg-[rgb(238,242,255)]"
                }`}
              >
                All
              </button>
              {fileTypes.map((type) => (
                <button
                  key={type}
                  onClick={() => updateParams({ fileType: type })}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                    fileType === type
                      ? "bg-[rgb(67,56,202)] text-white"
                      : "bg-[rgb(250,247,242)] text-[rgb(68,64,60)] hover:bg-[rgb(238,242,255)]"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Results */}
        <div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateParams({ search: searchInput.trim() });
              }}
              className="flex flex-1 items-center gap-2 rounded-full border border-[rgb(231,224,213)] bg-white px-4 py-2.5"
            >
              <Search className="h-5 w-5 shrink-0 text-[rgb(120,113,108)]" />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by name, tag, creator, software..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-[rgb(168,162,158)]"
              />
              <button
                type="submit"
                className="shrink-0 rounded-full bg-[rgb(67,56,202)] px-5 py-1.5 text-sm font-semibold text-white transition hover:bg-[rgb(55,48,163)]"
              >
                Search
              </button>
            </form>

            <select
              value={sort}
              onChange={(e) => updateParams({ sort: e.target.value })}
              className="rounded-full border border-[rgb(231,224,213)] bg-white px-4 py-2.5 text-sm font-medium text-[rgb(68,64,60)] outline-none focus:border-[rgb(67,56,202)]"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-80 animate-pulse rounded-3xl bg-[rgb(231,224,213)]/60"
                />
              ))}
            </div>
          ) : data && data.products.length > 0 ? (
            <>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {data.products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {data.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    disabled={page <= 1}
                    onClick={() => updateParams({ page: String(page - 1) })}
                    className="rounded-full border border-[rgb(231,224,213)] bg-white px-4 py-2 text-sm font-semibold text-[rgb(68,64,60)] transition enabled:hover:border-[rgb(67,56,202)] enabled:hover:text-[rgb(67,56,202)] disabled:opacity-40"
                  >
                    Previous
                  </button>
                  {Array.from({ length: data.totalPages }).map((_, index) => (
                    <button
                      key={index}
                      onClick={() => updateParams({ page: String(index + 1) })}
                      className={`h-10 w-10 rounded-full text-sm font-semibold transition ${
                        page === index + 1
                          ? "bg-[rgb(67,56,202)] text-white"
                          : "border border-[rgb(231,224,213)] bg-white text-[rgb(68,64,60)] hover:border-[rgb(67,56,202)] hover:text-[rgb(67,56,202)]"
                      }`}
                    >
                      {index + 1}
                    </button>
                  ))}
                  <button
                    disabled={page >= data.totalPages}
                    onClick={() => updateParams({ page: String(page + 1) })}
                    className="rounded-full border border-[rgb(231,224,213)] bg-white px-4 py-2 text-sm font-semibold text-[rgb(68,64,60)] transition enabled:hover:border-[rgb(67,56,202)] enabled:hover:text-[rgb(67,56,202)] disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="mt-6 rounded-3xl border border-dashed border-[rgb(231,224,213)] bg-white px-6 py-16 text-center">
              <p className="text-lg font-bold text-[rgb(28,25,23)]">
                No products match your filters
              </p>
              <p className="mt-1 text-sm text-[rgb(120,113,108)]">
                Try a different keyword or clear the filters.
              </p>
              <button
                onClick={clearFilters}
                className="mt-5 rounded-full bg-[rgb(67,56,202)] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[rgb(55,48,163)]"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full rounded-xl px-3 py-2 text-left text-sm transition ${
        active
          ? "bg-[rgb(67,56,202)] font-semibold text-white"
          : "text-[rgb(68,64,60)] hover:bg-[rgb(250,247,242)]"
      }`}
    >
      {label}
    </button>
  );
}
