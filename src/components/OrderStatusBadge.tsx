import type { OrderStatus } from "@/lib/types";
import { ORDER_STATUS_LABELS } from "@/lib/db-types";

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending_payment: "#9a978f",
  paid: "#4a8f6d",
  processing: "#e2622c",
  shipped: "#5b8fd4",
  delivered: "#4a8f6d",
  cancelled: "#b5453a",
  refund_requested: "#c97a3d",
  refunded: "#9a978f",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const color = STATUS_COLORS[status];
  return (
    <span
      className="inline-block border px-2.5 py-1 font-display text-[10px] uppercase tracking-[0.15em]"
      style={{ borderColor: `${color}66`, color }}
    >
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}
