import type { OrderStatus, ShippingAddress } from "./types";

export type DbBrand = {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  accent_color: string;
  logo_url: string | null;
  created_at: string;
};

export type DbCategory = {
  id: string;
  name: string;
  slug: string;
  description: string;
  created_at: string;
};

export type DbProduct = {
  id: string;
  brand_id: string | null;
  category_id: string | null;
  name: string;
  slug: string;
  scale: string;
  description: string;
  story_blurb: string;
  price: number;
  compare_at_price: number | null;
  stock_qty: number;
  images: string[];
  is_featured: boolean;
  is_limited_edition: boolean;
  status: "active" | "draft" | "sold_out";
  created_at: string;
};

export type DbProductVariant = {
  id: string;
  product_id: string;
  name: string;
  swatch: string | null;
  stock_qty: number;
  images: string[];
  position: number;
  created_at: string;
};

export type DbOrder = {
  id: string;
  order_number: string;
  customer_id: string | null;
  customer_name: string;
  phone: string;
  email: string;
  shipping_address: ShippingAddress;
  subtotal: number;
  shipping_fee: number;
  total: number;
  status: OrderStatus;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  created_at: string;
};

export type DbOrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name_snapshot: string;
  price_snapshot: number;
  qty: number;
  variant_id?: string | null;
  variant_name_snapshot?: string | null;
};

export type DbCustomerAddress = {
  id: string;
  customer_id: string;
  label: string;
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
  created_at: string;
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: "Pending Payment",
  paid: "Paid",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refund_requested: "Refund Requested",
  refunded: "Refunded",
};
