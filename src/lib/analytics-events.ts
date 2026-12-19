declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

type EcommerceItem = {
  item_id: string;
  item_name: string;
  item_brand?: string;
  item_variant?: string;
  price: number;
  quantity?: number;
};

function track(event: string, params: Record<string, unknown>) {
  if (typeof window === "undefined" || !window.gtag) return;
  window.gtag("event", event, params);
}

export function trackAddToCart(item: EcommerceItem) {
  track("add_to_cart", {
    currency: "INR",
    value: item.price * (item.quantity ?? 1),
    items: [item],
  });
}

export function trackBeginCheckout(items: EcommerceItem[], value: number) {
  track("begin_checkout", { currency: "INR", value, items });
}

export function trackPurchase(
  orderNumber: string,
  items: EcommerceItem[],
  value: number,
  shipping: number
) {
  track("purchase", {
    transaction_id: orderNumber,
    currency: "INR",
    value,
    shipping,
    items,
  });
}
