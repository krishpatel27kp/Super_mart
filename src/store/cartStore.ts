import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Product } from '@/types/product';

export type CartItem = {
  productId: string;
  name: string;
  brand: string;
  image: string;        // first image URL
  price: number;        // locked at time of adding
  mrp: number;
  quantity: number;
  stock: number;        // to enforce max qty
  slug: string;         // for product page links
};

interface CartStore {
  items: CartItem[];
  isDrawerOpen: boolean;
  // actions
  addToCart: (product: Product, qty?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, qty: number) => void;
  clearCart: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  // computed helpers (call as functions)
  getTotalItems: () => number;
  getSubtotal: () => number;
  getTotalSavings: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isDrawerOpen: false,

      addToCart: (product, qty = 1) => set(state => {
        const existing = state.items.find(i => i.productId === product.id);
        if (existing) {
          const newQty = Math.min(existing.quantity + qty, product.stock, 10);
          return {
            items: state.items.map(i =>
              i.productId === product.id ? { ...i, quantity: newQty } : i
            ),
            isDrawerOpen: true,
          };
        }
        const newItem: CartItem = {
          productId: product.id,
          name: product.name,
          brand: product.brand || 'Generic',
          image: product.images?.[0] || '',
          price: product.price,
          mrp: product.mrp || product.price,
          quantity: Math.min(qty, product.stock, 10),
          stock: product.stock,
          slug: product.slug,
        };
        return { items: [...state.items, newItem], isDrawerOpen: true };
      }),

      removeFromCart: (productId) =>
        set(state => ({ items: state.items.filter(i => i.productId !== productId) })),

      updateQuantity: (productId, qty) => set(state => ({
        items: qty < 1
          ? state.items.filter(i => i.productId !== productId)
          : state.items.map(i =>
              i.productId === productId
                ? { ...i, quantity: Math.min(qty, i.stock, 10) }
                : i
            ),
      })),

      clearCart: () => set({ items: [] }),
      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),

      getTotalItems: () => get().items.reduce((s, i) => s + i.quantity, 0),
      getSubtotal: () => get().items.reduce((s, i) => s + i.price * i.quantity, 0),
      getTotalSavings: () => get().items.reduce((s, i) => s + Math.max(0, i.mrp - i.price) * i.quantity, 0),
    }),
    {
      name: 'supermart-cart',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

interface BuyNowItem {
  productId: string;
  name: string;
  brand: string;
  image: string;
  price: number;
  mrp: number;
  quantity: number;
  stock: number;
  slug: string;
}

interface BuyNowStore {
  item: BuyNowItem | null;
  setBuyNowItem: (product: Product, quantity: number) => void;
}

export const useBuyNowStore = create<BuyNowStore>()(
  persist(
    (set) => ({
      item: null,
      setBuyNowItem: (product, quantity) => {
        const item: BuyNowItem = {
          productId: product.id,
          name: product.name,
          brand: product.brand || 'Generic',
          image: product.images?.[0] || '',
          price: product.price,
          mrp: product.mrp || product.price,
          quantity: Math.min(quantity, product.stock, 10),
          stock: product.stock,
          slug: product.slug,
        };
        set({ item });
      },
    }),
    {
      name: 'supermart-buynow',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
