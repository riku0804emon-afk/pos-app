import { create } from "zustand";
import type { Product, CartItem, Order, PaymentMethod } from "@/types/pos";

interface PosState {
  cart: CartItem[];
  orders: Order[];
  selectedCategory: string;
  searchQuery: string;

  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  checkout: (payment: PaymentMethod, receivedAmount: number) => Order;
  setSelectedCategory: (categoryId: string) => void;
  setSearchQuery: (query: string) => void;

  getCartItemQuantity: (productId: string) => number;
  getSubtotal: () => number;
  getTax8: () => number;
  getTax10: () => number;
  getTotalTax: () => number;
  getTotal: () => number;
  getCartCount: () => number;
}

export const usePosStore = create<PosState>((set, get) => ({
  cart: [],
  orders: [],
  selectedCategory: "all",
  searchQuery: "",

  addToCart: (product) => {
    set((state) => {
      const existing = state.cart.find(
        (item) => item.product.id === product.id,
      );
      if (existing) {
        return {
          cart: state.cart.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          ),
        };
      }
      return { cart: [...state.cart, { product, quantity: 1 }] };
    });
  },

  removeFromCart: (productId) => {
    set((state) => ({
      cart: state.cart.filter((item) => item.product.id !== productId),
    }));
  },

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeFromCart(productId);
      return;
    }
    set((state) => ({
      cart: state.cart.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item,
      ),
    }));
  },

  clearCart: () => set({ cart: [] }),

  checkout: (payment, receivedAmount) => {
    const { cart, getSubtotal, getTotalTax, getTotal } = get();
    const subtotal = getSubtotal();
    const tax = getTotalTax();
    const total = getTotal();

    const order: Order = {
      id: `ORD-${Date.now()}`,
      items: [...cart],
      subtotal,
      tax,
      total,
      payment,
      receivedAmount,
      change: payment === "cash" ? receivedAmount - total : 0,
      createdAt: new Date(),
    };

    set((state) => ({
      cart: [],
      orders: [order, ...state.orders],
    }));

    return order;
  },

  setSelectedCategory: (categoryId) =>
    set({ selectedCategory: categoryId }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  getCartItemQuantity: (productId) => {
    const item = get().cart.find((i) => i.product.id === productId);
    return item?.quantity ?? 0;
  },

  getSubtotal: () =>
    get().cart.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    ),

  getTax8: () =>
    get()
      .cart.filter((item) => item.product.taxRate === 0.08)
      .reduce(
        (sum, item) =>
          sum + Math.floor(item.product.price * item.quantity * 0.08),
        0,
      ),

  getTax10: () =>
    get()
      .cart.filter((item) => item.product.taxRate === 0.1)
      .reduce(
        (sum, item) =>
          sum + Math.floor(item.product.price * item.quantity * 0.1),
        0,
      ),

  getTotalTax: () => get().getTax8() + get().getTax10(),

  getTotal: () => get().getSubtotal() + get().getTotalTax(),

  getCartCount: () =>
    get().cart.reduce((sum, item) => sum + item.quantity, 0),
}));
