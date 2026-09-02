import { createClient } from "@/lib/supabase/server";
import type { DbOrder, DbOrderItem } from "@/lib/db-types";
import { formatINR } from "@/lib/format";

const REVENUE_STATUSES = ["paid", "processing", "shipped", "delivered"];

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .returns<DbOrder[]>();

  const allOrders = orders ?? [];
  const revenueOrders = allOrders.filter((o) => REVENUE_STATUSES.includes(o.status));

  const totalRevenue = revenueOrders.reduce((sum, o) => sum + o.total, 0);

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);
  const monthRevenue = revenueOrders
    .filter((o) => new Date(o.created_at) >= startOfMonth)
    .reduce((sum, o) => sum + o.total, 0);

  const statusCounts = allOrders.reduce<Record<string, number>>((acc, o) => {
    acc[o.status] = (acc[o.status] ?? 0) + 1;
    return acc;
  }, {});

  const { data: orderItems } = await supabase
    .from("order_items")
    .select("*")
    .returns<DbOrderItem[]>();

  const topProducts = Object.entries(
    (orderItems ?? []).reduce<Record<string, number>>((acc, item) => {
      acc[item.product_name_snapshot] = (acc[item.product_name_snapshot] ?? 0) + item.qty;
      return acc;
    }, {})
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="space-y-10">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="border border-border bg-surface p-6">
          <p className="text-xs uppercase tracking-wide text-muted">Total Revenue</p>
          <p className="mt-2 font-display text-2xl text-accent">
            {formatINR(totalRevenue)}
          </p>
        </div>
        <div className="border border-border bg-surface p-6">
          <p className="text-xs uppercase tracking-wide text-muted">This Month</p>
          <p className="mt-2 font-display text-2xl text-accent">
            {formatINR(monthRevenue)}
          </p>
        </div>
        <div className="border border-border bg-surface p-6">
          <p className="text-xs uppercase tracking-wide text-muted">Total Orders</p>
          <p className="mt-2 font-display text-2xl text-accent">{allOrders.length}</p>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <p className="mb-3 font-display text-xs uppercase tracking-[0.15em] text-muted">
            Orders by Status
          </p>
          <div className="space-y-1.5 border border-border bg-surface p-4">
            {Object.entries(statusCounts).length === 0 && (
              <p className="text-sm text-muted">No orders yet.</p>
            )}
            {Object.entries(statusCounts).map(([status, count]) => (
              <div key={status} className="flex justify-between text-sm">
                <span className="capitalize text-foreground/80">
                  {status.replace("_", " ")}
                </span>
                <span>{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-3 font-display text-xs uppercase tracking-[0.15em] text-muted">
            Top Selling Products
          </p>
          <div className="space-y-1.5 border border-border bg-surface p-4">
            {topProducts.length === 0 && (
              <p className="text-sm text-muted">No sales yet.</p>
            )}
            {topProducts.map(([name, qty]) => (
              <div key={name} className="flex justify-between text-sm">
                <span className="text-foreground/80">{name}</span>
                <span>{qty} sold</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
