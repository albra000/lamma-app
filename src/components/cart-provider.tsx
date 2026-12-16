"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { CartItem, CartState } from "@/lib/types";

const STORAGE_KEY = "lamma_cart_v1";

export interface CartPlaceInfo {
  id: number;
  slug: string;
  name: string;
  deliveryAvailable: boolean;
  deliveryFee: number;
}

interface CartContextValue {
  cart: CartState | null;
  ready: boolean;
  count: number;
  subtotal: number;
  addItem: (item: Omit<CartItem, "key">, place: CartPlaceInfo, replace?: boolean) => "added" | "conflict";
  updateQty: (key: string, qty: number) => void;
  removeItem: (key: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function sanitize(raw: unknown): CartState | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Partial<CartState>;
  if (typeof value.placeId !== "number" || !Array.isArray(value.items) || !value.items.length) return null;
  const items = value.items
    .filter((item) => item && typeof item.itemId === "number" && typeof item.qty === "number" && item.qty > 0)
    .map((item) => ({
      key: String(item.key ?? `${item.itemId}`),
      itemId: Number(item.itemId),
      name: String(item.name ?? ""),
      basePrice: Number(item.basePrice ?? 0),
      unitPrice: Number(item.unitPrice ?? 0),
      qty: Math.min(50, Math.max(1, Math.floor(Number(item.qty)))),
      options: Array.isArray(item.options) ? item.options : [],
      notes: String(item.notes ?? ""),
      imageUrl: item.imageUrl ?? null,
    }));
  if (!items.length) return null;
  return {
    placeId: Number(value.placeId),
    placeSlug: String(value.placeSlug ?? ""),
    placeName: String(value.placeName ?? ""),
    deliveryAvailable: Boolean(value.deliveryAvailable),
    deliveryFee: Number(value.deliveryFee ?? 0),
    items,
  };
}

function itemKey(item: Omit<CartItem, "key">): string {
  const optionIds = item.options
    .map((o) => o.id)
    .sort((a, b) => a - b)
    .join(",");
  return `${item.itemId}|${optionIds}|${item.notes.trim()}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartState | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) setCart(sanitize(JSON.parse(stored)));
    } catch {
      // ignore corrupted storage
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      if (cart) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // storage might be full/disabled — cart still works in memory
    }
  }, [cart, ready]);

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key !== STORAGE_KEY) return;
      try {
        setCart(event.newValue ? sanitize(JSON.parse(event.newValue)) : null);
      } catch {
        // ignore
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const addItem = useCallback<CartContextValue["addItem"]>((item, place, replace = false) => {
    const key = itemKey(item);
    let conflict = false;
    setCart((current) => {
      if (current && current.placeId !== place.id && !replace) {
        conflict = true;
        return current;
      }
      const base: CartState =
        !current || current.placeId !== place.id
          ? {
              placeId: place.id,
              placeSlug: place.slug,
              placeName: place.name,
              deliveryAvailable: place.deliveryAvailable,
              deliveryFee: place.deliveryFee,
              items: [],
            }
          : current;
      const existing = base.items.find((line) => line.key === key);
      const items = existing
        ? base.items.map((line) =>
            line.key === key ? { ...line, qty: Math.min(50, line.qty + item.qty) } : line,
          )
        : [...base.items, { ...item, key }];
      return { ...base, items };
    });
    // React state updater runs synchronously in this event for the conflict check,
    // but we return based on a snapshot check to stay reliable in concurrent mode.
    if (!replace && cart && cart.placeId !== place.id) return "conflict";
    return conflict ? "conflict" : "added";
  }, [cart]);

  const updateQty = useCallback((key: string, qty: number) => {
    setCart((current) => {
      if (!current) return current;
      const clean = Math.min(50, Math.max(0, Math.floor(qty)));
      const items = clean <= 0 ? current.items.filter((l) => l.key !== key) : current.items.map((l) => (l.key === key ? { ...l, qty: clean } : l));
      if (!items.length) return null;
      return { ...current, items };
    });
  }, []);

  const removeItem = useCallback((key: string) => {
    setCart((current) => {
      if (!current) return current;
      const items = current.items.filter((l) => l.key !== key);
      return items.length ? { ...current, items } : null;
    });
  }, []);

  const clear = useCallback(() => setCart(null), []);

  const value = useMemo<CartContextValue>(() => {
    const count = cart?.items.reduce((sum, item) => sum + item.qty, 0) ?? 0;
    const subtotal = cart?.items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0) ?? 0;
    return { cart, ready, count, subtotal, addItem, updateQty, removeItem, clear };
  }, [cart, ready, addItem, updateQty, removeItem, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
