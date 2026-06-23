// ─── Product Types ──────────────────────────────────────────────

export interface KaprukaProduct {
  id: string;
  name: string;
  price: number;
  original_price?: number;
  currency: string;
  description: string;
  images: string[];
  in_stock: boolean;
  stock_level?: string;
  category: string;
  url: string;
  rating?: number;
  review_count?: number;
}

export interface SearchProductsParams {
  q: string;
  category?: string;
  min_price?: number;
  max_price?: number;
  in_stock_only?: boolean;
  sort?: "price_asc" | "price_desc" | "popularity" | "newest";
  limit?: number;
  cursor?: string;
  currency?: "LKR" | "USD";
}

export interface SearchProductsResult {
  products: KaprukaProduct[];
  total: number;
  next_cursor?: string;
}

// ─── Delivery Types ────────────────────────────────────────────

export interface DeliveryCity {
  name: string;
  district?: string;
  province?: string;
}

export interface DeliveryCheckResult {
  deliverable: boolean;
  flat_rate_lkr: number;
  perishable_warning?: boolean;
  estimated_days?: string;
}

// ─── Order Types ───────────────────────────────────────────────

export interface CartItem {
  product_id: string;
  name: string;
  quantity: number;
  price: number;
  image?: string;
}

export interface OrderRecipient {
  name: string;
  phone: string;
  address: string;
  city: string;
}

export interface CreateOrderParams {
  cart: CartItem[];
  recipient: OrderRecipient;
  delivery_date: string;
  sender?: { name: string };
  gift_message?: string;
  currency?: "LKR" | "USD";
}

export interface CreateOrderResult {
  order_number: string;
  pay_url: string;
  total: number;
  currency: string;
  expires_at: string;
}

export interface OrderStatus {
  order_number: string;
  status: string;
  recipient: string;
  items: CartItem[];
  delivery_progress: { date: string; status: string }[];
}

// ─── Agent / Chat Types ────────────────────────────────────────

export type Language = "en" | "si" | "ta";

export interface ChatState {
  cart: CartItem[];
  currentOrder: CreateOrderResult | null;
  language: Language;
}
