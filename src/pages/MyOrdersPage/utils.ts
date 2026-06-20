import type { OrderStatus } from "../../utils/orders";

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("es-AR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getBusinessesFromOrders(
  orders: OrderStatus[],
): { slug: string; name: string }[] {
  const seen = new Set<string>();
  const businesses: { slug: string; name: string }[] = [];
  for (const o of orders) {
    if (!seen.has(o.business_slug)) {
      seen.add(o.business_slug);
      businesses.push({
        slug: o.business_slug,
        name: o.business_name || o.business_slug,
      });
    }
  }
  return businesses;
}
