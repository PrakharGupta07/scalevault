export type ProductStatus = "active" | "draft" | "sold_out";

export type Brand = {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  accentColor: string;
  logoUrl: string | null;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
};

export type Product = {
  id: string;
  brandId: string;
  categoryId: string;
  name: string;
  slug: string;
  scale: string;
  description: string;
  storyBlurb: string;
  price: number;
  compareAtPrice: number | null;
  stockQty: number;
  images: string[];
  isFeatured: boolean;
  isLimitedEdition: boolean;
  status: ProductStatus;
  createdAt: string;
};

export type CartLine = {
  productId: string;
  /** Selected colour/option, when the product has options. */
  variantId?: string | null;
  variantName?: string | null;
  slug: string;
  name: string;
  brandName: string;
  accentColor: string;
  image: string | null;
  price: number;
  stockQty: number;
  qty: number;
};

export type IndianState =
  | "Andaman and Nicobar Islands"
  | "Andhra Pradesh"
  | "Arunachal Pradesh"
  | "Assam"
  | "Bihar"
  | "Chandigarh"
  | "Chhattisgarh"
  | "Dadra and Nagar Haveli and Daman and Diu"
  | "Delhi"
  | "Goa"
  | "Gujarat"
  | "Haryana"
  | "Himachal Pradesh"
  | "Jammu and Kashmir"
  | "Jharkhand"
  | "Karnataka"
  | "Kerala"
  | "Ladakh"
  | "Lakshadweep"
  | "Madhya Pradesh"
  | "Maharashtra"
  | "Manipur"
  | "Meghalaya"
  | "Mizoram"
  | "Nagaland"
  | "Odisha"
  | "Puducherry"
  | "Punjab"
  | "Rajasthan"
  | "Sikkim"
  | "Tamil Nadu"
  | "Telangana"
  | "Tripura"
  | "Uttar Pradesh"
  | "Uttarakhand"
  | "West Bengal";

export const INDIAN_STATES: IndianState[] = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

export type ShippingAddress = {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: IndianState;
  pincode: string;
};

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refund_requested"
  | "refunded";

export const FREE_SHIPPING_THRESHOLD = 799;
export const FLAT_SHIPPING_FEE = 49;

export function calculateShipping(subtotal: number): number {
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
}

/** One cart line per product + option pair. */
export function cartLineKey(line: { productId: string; variantId?: string | null }) {
  return `${line.productId}:${line.variantId ?? ""}`;
}
