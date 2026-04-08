export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image?: string;
  barcode?: string;
  stock: number;
  taxRate: number; // 0.1 for 10%, 0.08 for 8%
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  payment: PaymentMethod;
  change: number;
  receivedAmount: number;
  createdAt: Date;
}

export type PaymentMethod = "cash" | "card" | "qr" | "ic";

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}
