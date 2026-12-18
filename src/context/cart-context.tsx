"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Product } from "@/types";
import { useSession } from "@/lib/auth-client";

// Cart and wishlist live in the browser (localStorage), not the database.
// IMPORTANT: storage keys include the logged-in user's id, so one
// account's cart/wishlist never leaks into another account on the
// same browser. Guests share a "guest" key.
// Digital products are bought once, so each product appears at
// most once in the cart — there is no quantity.
// The server never trusts these prices at checkout; it re-reads
// every product from MongoDB before creating a payment.
export interface CartItem {
  productId: string;
  name: string;
  thumbnail: string;
  price: number;
  oldPrice?: number;
  sellerName: string;
  fileType: string;
}

interface CartContextValue {
  items: CartItem[];
  addToCart: (product: Product) => boolean;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  isInCart: (productId: string) => boolean;
  wishlist: CartItem[];
  toggleWishlist: (product: Product) => boolean;
  isInWishlist: (productId: string) => boolean;
  subtotal: number;
  discount: number;
  total: number;
}

const CartContext = createContext<CartContextValue | null>(null);

function readList(key: string): CartItem[] {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending } = useSession();
  const userId = session?.user?.id || "guest";
  const cartKey = `pixelmart-cart-${userId}`;
  const wishlistKey = `pixelmart-wishlist-${userId}`;

  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<CartItem[]>([]);
  const loadedKeyRef = useRef<string>("");

  useEffect(() => {
    // Wait until we know who is logged in, then load THAT user's lists.
    // Runs again whenever the account changes (login/logout/switch).
    if (isPending) return;
    const frame = requestAnimationFrame(() => {
      setItems(readList(cartKey));
      setWishlist(readList(wishlistKey));
      loadedKeyRef.current = cartKey;
    });
    return () => cancelAnimationFrame(frame);
  }, [isPending, cartKey, wishlistKey]);

  function save(next: CartItem[]) {
    setItems(next);
    localStorage.setItem(cartKey, JSON.stringify(next));
  }

  function toItem(product: Product): CartItem {
    return {
      productId: product._id,
      name: product.name,
      thumbnail: product.thumbnail,
      price: product.price,
      oldPrice: product.oldPrice,
      sellerName: product.sellerName,
      fileType: product.fileType,
    };
  }

  function addToCart(product: Product) {
    if (items.some((item) => item.productId === product._id)) return false;
    save([...items, toItem(product)]);
    return true;
  }

  function removeFromCart(productId: string) {
    save(items.filter((item) => item.productId !== productId));
  }

  function clearCart() {
    save([]);
  }

  function isInCart(productId: string) {
    return items.some((item) => item.productId === productId);
  }

  function toggleWishlist(product: Product) {
    if (wishlist.some((item) => item.productId === product._id)) {
      const next = wishlist.filter((item) => item.productId !== product._id);
      setWishlist(next);
      localStorage.setItem(wishlistKey, JSON.stringify(next));
      return false;
    }
    const next = [...wishlist, toItem(product)];
    setWishlist(next);
    localStorage.setItem(wishlistKey, JSON.stringify(next));
    return true;
  }

  function isInWishlist(productId: string) {
    return wishlist.some((item) => item.productId === productId);
  }

  const subtotal = items.reduce(
    (sum, item) => sum + (item.oldPrice || item.price),
    0,
  );
  const total = items.reduce((sum, item) => sum + item.price, 0);
  const discount = subtotal - total;

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        clearCart,
        isInCart,
        wishlist,
        toggleWishlist,
        isInWishlist,
        subtotal,
        discount,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
