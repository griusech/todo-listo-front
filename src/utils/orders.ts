import { FF_NETLIFY } from "../config/features";
import { withCsrf } from "../api";

const API_BASE = import.meta.env.VITE_API_URL || '';

export interface OrderData {
  customer_name: string;
  customer_surname: string;
  customer_phone: string;
  items: string;
  total: string;
  cartToken: number;
}

export interface OrderStatus {
  id: string;
  business_slug: string;
  business_name?: string;
  customer_name: string;
  customer_surname?: string;
  customer_phone: string;
  items: string;
  total: string;
  status: string;
  token?: string;
  created_at: string;
  payment_method?: string;
}

export async function fetchCartToken(): Promise<number> {
  if (FF_NETLIFY) return 12345;
  const res = await fetch(`${API_BASE}/api/cart-token`);
  const data = await res.json();
  return data.token;
}

export async function createOrder(
  slug: string,
  data: OrderData,
): Promise<{ ok: boolean; orderId?: string; token?: string; error?: string }> {
  const res = await fetch(`${API_BASE}/api/businesses/${slug}/orders`, {
    method: 'POST',
    headers: withCsrf({ 'content-type': 'application/json' }),
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) return { ok: false, error: result.error || 'Error al crear pedido' };
  return { ok: true, orderId: result.orderId, token: result.token };
}

export async function getOrder(
  token: string,
): Promise<{ order?: OrderStatus; error?: string }> {
  const res = await fetch(`${API_BASE}/api/orders/${token}`);
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { error: data.error || 'Pedido no encontrado' };
  }
  const order = await res.json();
  return { order };
}

export async function listOrders(
  slug: string,
): Promise<{ orders?: OrderStatus[]; error?: string }> {
  const res = await fetch(`${API_BASE}/api/businesses/${slug}/orders/list`, {
    method: 'POST',
    headers: withCsrf({ 'content-type': 'application/json' }),
    credentials: 'include',
  });
  const result = await res.json();
  if (!res.ok) return { error: result.error || 'Error al cargar pedidos' };
  return { orders: result };
}

export async function updateOrderStatus(
  slug: string,
  id: string,
  status: string,
  signal?: AbortSignal,
): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch(`${API_BASE}/api/businesses/${slug}/orders/${id}`, {
    method: 'PUT',
    headers: withCsrf({ 'content-type': 'application/json' }),
    credentials: 'include',
    body: JSON.stringify({ status }),
    signal,
  });
  const result = await res.json();
  if (!res.ok) return { ok: false, error: result.error || 'Error al actualizar estado' };
  return { ok: true };
}
