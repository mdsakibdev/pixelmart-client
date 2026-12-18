import type { Category, Creator, Product } from "@/types";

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

export interface ProductsResponse {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
  pageSize: number;
}

export interface ProductFilters {
  search?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  rating?: string;
  fileType?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

// Search, filter, sort and pagination all happen on the backend.
// This function only turns the filters into a URL query string,
// for example: /api/products?search=ui&category=UI+Kits&sort=price-low&page=1
export function getProducts(filters: ProductFilters) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      params.set(key, String(value));
    }
  });
  return fetchData<ProductsResponse>(`/api/products?${params.toString()}`);
}

export function getProduct(id: string) {
  return fetchData<Product>(`/api/products/${id}`);
}

// Featured creators: Express groups products by seller with a
// MongoDB aggregation, so counts and sales arrive ready-made.
export function getCreators() {
  return fetchData<Creator[]>("/api/creators");
}

// Protected calls: first ask BetterAuth for a JWT (the browser
// cookie proves who we are), then send it to Express, which
// verifies the signature before doing anything.
async function authFetch<T>(path: string, body: unknown): Promise<T> {
  const tokenRes = await fetch("/api/auth/token");
  const { token } = await tokenRes.json();
  const res = await fetch(`${SERVER_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Request failed");
  }
  return data;
}

export function startCheckout(productIds: string[]) {
  return authFetch<{ url: string; orderId: string }>(
    "/api/payments/checkout",
    { productIds },
  );
}

export function verifyPayment(sessionId: string) {
  return authFetch<{ status: string; order: unknown }>(
    "/api/payments/verify",
    { sessionId },
  );
}
