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

// Public reads must never crash a whole page. On Vercel the
// Express server sleeps between visits; the first request
// after a quiet period can be slow or time out while it
// wakes up (cold start). If that throws inside a Server
// Component, Next.js shows the full-page error screen.
// So public list reads fall back to empty data instead:
// the page still opens, sections just show empty for that
// one visit, and the next visit is warm and full.
// Protected/user-action calls below still throw on purpose,
// because the user must see that their action failed.
async function fetchList<T>(path: string): Promise<T[]> {
  try {
    const data = await fetchData<T[]>(path);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function getFeaturedProducts() {
  return fetchList<Product>("/api/products/featured");
}

export function getTrendingProducts() {
  return fetchList<Product>("/api/products/trending");
}

export function getCategories() {
  return fetchList<Category>("/api/categories");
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
  return fetchData<ProductsResponse>(`/api/products?${params.toString()}`).catch(
    () => ({
      products: [],
      total: 0,
      page: filters.page || 1,
      totalPages: 1,
      pageSize: filters.limit || 9,
    }),
  );
}

// Returns null when the product does not exist OR the
// server could not answer (cold start). The product page
// turns null into the Not Found page instead of crashing.
export function getProduct(id: string): Promise<Product | null> {
  return fetchData<Product>(`/api/products/${id}`).catch(() => null);
}

// Featured creators: Express groups products by seller with a
// MongoDB aggregation, so counts and sales arrive ready-made.
export function getCreators() {
  return fetchList<Creator>("/api/creators");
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


// Protected GET calls (dashboard data). Same JWT flow as authFetch.
async function authGet<T>(path: string): Promise<T> {
  const tokenRes = await fetch("/api/auth/token");
  const { token } = await tokenRes.json();
  const res = await fetch(`${SERVER_URL}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Request failed");
  }
  return data;
}

export interface OrderItem {
  productId: string;
  name: string;
  thumbnail: string;
  price: number;
  sellerId: string;
}

export interface Order {
  _id: string;
  buyerName?: string;
  buyerEmail?: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  status: string;
  createdAt: string;
}

export interface BuyerOverview {
  totalOrders: number;
  totalSpent: number;
  totalProducts: number;
  recentOrders: Order[];
}

export function getBuyerOverview() {
  return authGet<BuyerOverview>("/api/buyer/overview");
}

export function getBuyerPurchases() {
  return authGet<Order[]>("/api/buyer/purchases");
}

// Download needs the JWT header, so it cannot be a plain link.
// We fetch the file as a blob and save it through a temporary link.
export async function downloadProduct(orderId: string, productId: string) {
  const tokenRes = await fetch("/api/auth/token");
  const { token } = await tokenRes.json();
  const res = await fetch(
    `${SERVER_URL}/api/buyer/download/${orderId}/${productId}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!res.ok) {
    throw new Error("Download failed");
  }
  const blob = await res.blob();
  const disposition = res.headers.get("Content-Disposition") || "";
  const match = disposition.match(/filename="([^"]+)"/);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = match ? match[1] : "pixelmart-download.txt";
  link.click();
  URL.revokeObjectURL(url);
}


export interface SellerApplication {
  storeName: string;
  storeDescription: string;
  portfolioUrl: string;
  experience: string;
  status: "pending" | "approved" | "rejected";
  appliedAt: string;
  rejectionReason?: string;
}

export interface SellerStatus {
  role: string;
  application: SellerApplication | null;
  storeName: string | null;
}

export function getSellerStatus() {
  return authGet<SellerStatus>("/api/sellers/status");
}

export function applyAsSeller(data: {
  storeName: string;
  storeDescription: string;
  portfolioUrl: string;
  experience: string;
}) {
  return authFetch<{ message: string; application: SellerApplication }>(
    "/api/sellers/apply",
    data,
  );
}


// --- Step 8B: admin seller approval + seller overview ---

export interface SellerApplicationRow {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: string;
  storeName?: string;
  sellerApplication: SellerApplication;
}

export function getSellerApplications() {
  return authGet<SellerApplicationRow[]>("/api/admin/seller-applications");
}

export function approveSeller(userId: string) {
  return authFetch<{ message: string }>(
    `/api/admin/seller-applications/${userId}/approve`,
    {},
  );
}

export function rejectSeller(userId: string, reason: string) {
  return authFetch<{ message: string }>(
    `/api/admin/seller-applications/${userId}/reject`,
    { reason },
  );
}

export interface SellerOverview {
  storeName: string;
  storeDescription: string;
  products: {
    total: number;
    approved: number;
    pending: number;
    rejected: number;
  };
  totalSales: number;
  grossEarnings: number;
  netEarnings: number;
  recentSales: { productName: string; price: number; createdAt: string }[];
}

export function getSellerOverview() {
  return authGet<SellerOverview>("/api/seller/overview");
}

// --- Step 8C: seller add product + admin product management ---

export interface NewProduct {
  name: string;
  category: string;
  shortDescription: string;
  description: string;
  thumbnail: string;
  previewImages: string[];
  fileKey: string;
  regularPrice: number;
  discountPrice?: number;
  tags: string[];
  fileType: string;
  fileSize: number;
  software: string;
}

export function addProduct(data: NewProduct) {
  return authFetch<{ message: string; productId: string }>(
    "/api/seller/products",
    data,
  );
}

export function getMyProducts() {
  return authGet<Product[]>("/api/seller/products");
}

// DELETE needs the same JWT header as the other protected calls.
export async function deleteMyProduct(productId: string) {
  const tokenRes = await fetch("/api/auth/token");
  const { token } = await tokenRes.json();
  const res = await fetch(`${SERVER_URL}/api/seller/products/${productId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Delete failed");
  }
  return data as { message: string };
}

export function getAdminProducts(status = "") {
  const query = status ? `?status=${status}` : "";
  return authGet<Product[]>(`/api/admin/products${query}`);
}

export function approveProduct(productId: string) {
  return authFetch<{ message: string }>(
    `/api/admin/products/${productId}/approve`,
    {},
  );
}

export function rejectProduct(productId: string, reason: string) {
  return authFetch<{ message: string }>(
    `/api/admin/products/${productId}/reject`,
    { reason },
  );
}


export function getMyProduct(productId: string) {
  return authGet<Product & { fileKey: string; shortDescription?: string }>(
    `/api/seller/products/${productId}`,
  );
}

export async function updateMyProduct(
  productId: string,
  data: Record<string, unknown>,
) {
  const tokenRes = await fetch("/api/auth/token");
  const { token } = await tokenRes.json();
  const res = await fetch(`${SERVER_URL}/api/seller/products/${productId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) {
    throw new Error(result.message || "Update failed");
  }
  return result as { message: string };
}


// --- Step 9: seller sales/earnings/profile + admin management ---

export interface SellerSale {
  orderId: string;
  productId: string;
  productName: string;
  thumbnail: string;
  price: number;
  buyerName: string;
  buyerEmail: string;
  createdAt: string;
}

export function getSellerSales() {
  return authGet<SellerSale[]>("/api/seller/sales");
}

export interface SellerEarnings {
  totalSales: number;
  grossEarnings: number;
  commission: number;
  netEarnings: number;
  monthly: { year: number; month: number; sales: number; gross: number; net: number }[];
  bestSellers: { productId: string; productName: string; sales: number; gross: number; net: number }[];
}

export function getSellerEarnings() {
  return authGet<SellerEarnings>("/api/seller/earnings");
}

export interface SellerProfile {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: string;
  storeName?: string;
  storeDescription?: string;
  createdAt: string;
}

export function getSellerProfile() {
  return authGet<SellerProfile>("/api/seller/profile");
}

export async function updateSellerProfile(data: {
  storeName: string;
  storeDescription: string;
}) {
  const tokenRes = await fetch("/api/auth/token");
  const { token } = await tokenRes.json();
  const res = await fetch(`${SERVER_URL}/api/seller/profile`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) {
    throw new Error(result.message || "Update failed");
  }
  return result as { message: string };
}

export interface AdminOverview {
  users: { total: number; buyer: number; seller: number; admin: number };
  products: { total: number; approved: number; pending: number; rejected: number; archived: number };
  orders: { total: number; paid: number };
  revenue: number;
  platformCommission: number;
  pendingApplications: number;
  monthlyRevenue: { year: number; month: number; orders: number; revenue: number }[];
}

export function getAdminOverview() {
  return authGet<AdminOverview>("/api/admin/overview");
}

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: string;
  isBlocked?: boolean;
  storeName?: string;
  createdAt: string;
}

export function getAdminUsers(search = "", role = "") {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (role) params.set("role", role);
  const query = params.toString();
  return authGet<AdminUser[]>(`/api/admin/users${query ? `?${query}` : ""}`);
}

export function updateUserRole(userId: string, role: string) {
  return authFetch<{ message: string }>(`/api/admin/users/${userId}/role`, {
    role,
  });
}

export function setUserBlocked(userId: string, blocked: boolean) {
  return authFetch<{ message: string }>(`/api/admin/users/${userId}/block`, {
    blocked,
  });
}

export interface AdminOrdersResponse {
  orders: Order[];
  total: number;
  page: number;
  totalPages: number;
  pageSize: number;
}

export function getAdminOrders(search = "", status = "", page = 1, limit = 10) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (status) params.set("status", status);
  params.set("page", String(page));
  params.set("limit", String(limit));
  return authGet<AdminOrdersResponse>(`/api/admin/orders?${params.toString()}`);
}

export interface AdminPayment {
  _id: string;
  orderId: string;
  buyerEmail: string;
  amount: number;
  currency: string;
  status: string;
  gateway: string;
  transactionId?: string;
  createdAt: string;
}

export function getAdminPayments(search = "", status = "") {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (status) params.set("status", status);
  const query = params.toString();
  return authGet<AdminPayment[]>(`/api/admin/payments${query ? `?${query}` : ""}`);
}

// --- Step 10: verified-purchaser reviews ---

export interface Review {
  _id: string;
  productId: string;
  productName: string;
  productThumbnail: string;
  sellerId: string;
  buyerId: string;
  buyerName: string;
  buyerImage: string;
  rating: number;
  comment: string;
  status: string;
  moderationReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewEligibility {
  canReview: boolean;
  reason: string;
  ownReview: Review | null;
}

// Public: guests can read reviews.
export function getProductReviews(productId: string) {
  return fetchList<Review>(`/api/reviews/product/${productId}`);
}

export function getLatestReviews() {
  return fetchList<Review>("/api/reviews/latest");
}

export function getReviewEligibility(productId: string) {
  return authGet<ReviewEligibility>(`/api/reviews/eligibility/${productId}`);
}

export function submitReview(data: {
  productId: string;
  rating: number;
  comment: string;
}) {
  return authFetch<Review>("/api/reviews", data);
}

// PUT/DELETE with the same JWT flow as the other protected calls.
async function authMethod<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const tokenRes = await fetch("/api/auth/token");
  const { token } = await tokenRes.json();
  const res = await fetch(`${SERVER_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Request failed");
  }
  return data;
}

export function updateReview(
  reviewId: string,
  data: { rating: number; comment: string },
) {
  return authMethod<{ message: string }>("PUT", `/api/reviews/${reviewId}`, data);
}

export function deleteReview(reviewId: string) {
  return authMethod<{ message: string }>("DELETE", `/api/reviews/${reviewId}`);
}

export function getMyReviews() {
  return authGet<Review[]>("/api/reviews/mine");
}

export function getSellerReviews() {
  return authGet<Review[]>("/api/reviews/seller");
}

export function getAdminReviews(search = "", status = "") {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (status) params.set("status", status);
  return authGet<Review[]>(`/api/admin/reviews?${params.toString()}`);
}

export function removeReview(reviewId: string, reason: string) {
  return authFetch<{ message: string }>(
    `/api/admin/reviews/${reviewId}/remove`,
    { reason },
  );
}

// --- AI product recommendation (Step 11) ---
// Public: guests can use the AI finder. The Express backend holds
// the Gemini key; the browser never sees it.
export interface AiRecommendation {
  product: Product;
  reason: string;
}

export interface AiRecommendResponse {
  source: "ai" | "fallback";
  message?: string;
  recommendations: AiRecommendation[];
}

export async function recommendProducts(
  query: string,
): Promise<AiRecommendResponse> {
  const res = await fetch(`${SERVER_URL}/api/ai/recommend`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "AI recommendation failed");
  }
  return data;
}

// --- AI chat assistant (floating widget) ---
// Public: guests can chat. History is sent each time (server keeps
// only the last 10). The Gemini key stays on the Express server.
export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatResponse {
  source: "ai" | "fallback";
  reply: string;
  products: Product[];
}

export async function chatWithAssistant(
  messages: ChatMessage[],
): Promise<ChatResponse> {
  const res = await fetch(`${SERVER_URL}/api/ai/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Assistant is unavailable right now.");
  }
  return data;
}
