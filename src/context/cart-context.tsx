"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Product } from "@/types";

// Cart and wishlist live in the browser (localStorage), not the database.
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

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<CartItem[]>([]);

  useEffect(() => {
    // Read saved data after first paint (localStorage does not
    // exist on the server, so it cannot be read during render).
    const frame = requestAnimationFrame(() => {
      try {
        const savedCart = localStorage.getItem("pixelmart-cart");
        if (savedCart) setItems(JSON.parse(savedCart));
        const savedWishlist = localStorage.getItem("pixelmart-wishlist");
        if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
      } catch {
        // corrupted storage: start empty
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function save(next: CartItem[]) {
    setItems(next);
    localStorage.setItem("pixelmart-cart", JSON.stringify(next));
  }

  function addToCart(product: Product) {
    if (items.some((item) => item.productId === product._id)) return false;
    save([
      ...items,
      {
        productId: product._id,
        name: product.name,
        thumbnail: product.thumbnail,
        price: product.price,
        oldPrice: product.oldPrice,
        sellerName: product.sellerName,
        fileType: product.fileType,
      },
    ]);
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
      localStorage.setItem("pixelmart-wishlist", JSON.stringify(next));
      return false;
    }
    const next = [
      ...wishlist,
      {
        productId: product._id,
        name: product.name,
        thumbnail: product.thumbnail,
        price: product.price,
        oldPrice: product.oldPrice,
        sellerName: product.sellerName,
        fileType: product.fileType,
      },
    ];
    setWishlist(next);
    localStorage.setItem("pixelmart-wishlist", JSON.stringify(next));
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
