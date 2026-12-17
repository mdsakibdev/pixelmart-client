import type { Category, Product } from "@/types";

// All data calls go through the Express server.
// NEXT_PUBLIC_SERVER_URL is the server address (localhost:5000 locally).
const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000";

async function fetchData<T>(path: string): Promise<T> {
  const res = await fetch(`${SERVER_URL}${path}`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch ${path}`);
  }
  return res.json();
}

export function getFeaturedProducts() {
  return fetchData<Product[]>("/api/products/featured");
}

export function getTrendingProducts() {
  return fetchData<Product[]>("/api/products/trending");
}

export function getCategories() {
  return fetchData<Category[]>("/api/categories");
}
