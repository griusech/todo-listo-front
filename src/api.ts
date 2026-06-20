import { FF_NETLIFY } from "./config/features";
import { MOCK_USER } from "./data/mockUser";

export const API_BASE = import.meta.env.VITE_API_URL || '';

/* ── CSRF helper ── */
/* Lee el token CSRF de la cookie set-csrf-token (double-submit cookie pattern) */

export function getCsrfToken(): string | null {
  const match = document.cookie.match(/(?:^|;\s*)csrf_token=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function withCsrf(headers: Record<string, string> = {}): Record<string, string> {
  const token = getCsrfToken();
  if (token) headers['x-csrf-token'] = token;
  return headers;
}

/* ---- fetch con auto-refresh en 401 ---- */
/* El token se envía automáticamente via cookie httpOnly — no hace falta Authorization header */

async function fetchWithAuth(url: string, options: RequestInit = {}): Promise<Response> {
  const res = await fetch(url, { ...options, credentials: 'include' });

  /* No reintentar si la request ya era un refresh (evita loop) */
  if (res.status === 401 && !url.includes('/api/auth/refresh')) {
    const refreshRes = await fetch(`${API_BASE}/api/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });

    if (refreshRes.ok) {
      /* Reintentar request original — la cookie se actualizó automáticamente */
      return fetch(url, { ...options, credentials: 'include' });
    }
  }

  return res;
}

interface MenuItemWithImage {
  id: string;
  name: string;
  description: string;
  price: string;
  image?: string;
  featured?: boolean;
  originalPrice?: string;
  badge?: string;
}

interface RegisterData {
  name: string;
  ownerName: string;
  phone: string;
  address: string;
  neighborhood?: string;
  categories: string[];
  description?: string;
  openTime: string;
  closeTime: string;
  estimatedTimeMin: number;
  estimatedTimeMax: number;
  minimumOrder: string;
  deliveryDays: string[];
  deliveryModes: string[];
  menuItems: MenuItemWithImage[];
  image?: string;
  banner?: string;
}

export const api = {
  async uploadImage(dataUrl: string, type: 'business' | 'avatar' = 'business'): Promise<{ url?: string; error?: string }> {
    const res = await fetch(`${API_BASE}/api/upload`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ data: dataUrl, type }),
    });
    const result = await res.json();
    if (!res.ok) return { error: result.error || 'Error al subir imagen' };
    return { url: result.url };
  },

  async validateInvite(token: string): Promise<{ valid: boolean; error?: string; prefill?: import('./types').RegistrationPrefill }> {
    const res = await fetch(`${API_BASE}/api/invite/${token}`);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { valid: false, error: data.error || 'Invitación inválida' };
    }
    const data = await res.json();
    return { valid: true, prefill: data.prefill || undefined };
  },

  async register(
    token: string,
    data: RegisterData,
    signal?: AbortSignal
  ): Promise<{ ok: boolean; error?: string; businessId?: string; slug?: string }> {
    const res = await fetch(`${API_BASE}/api/register/${token}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(data),
      signal,
    });
    const result = await res.json();
    if (!res.ok) return { ok: false, error: result.error || 'Error al registrar' };
    return { ok: true, businessId: result.businessId, slug: result.slug };
  },

  async getBusinesses() {
    const res = await fetch(`${API_BASE}/api/businesses`);
    if (!res.ok) throw new Error('Error al cargar comercios');
    return res.json();
  },

  async getBusiness(slug: string) {
    const res = await fetch(`${API_BASE}/api/businesses/${slug}`);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Comercio no encontrado');
    }
    return res.json();
  },

  async registerBusinessFromSession(
    data: RegisterData,
    signal?: AbortSignal
  ): Promise<{ ok: boolean; error?: string; slug?: string }> {
    const res = await fetch(`${API_BASE}/api/business/auth/register-business`, {
      method: 'POST',
      headers: withCsrf({ 'content-type': 'application/json' }),
      credentials: 'include',
      body: JSON.stringify(data),
      signal,
    });
    const result = await res.json();
    if (!res.ok) return { ok: false, error: result.error || 'Error al registrar' };
    return { ok: true, slug: result.slug };
  },

  async updateBusiness(
    slug: string,
    data: RegisterData,
    signal?: AbortSignal
  ): Promise<{ ok: boolean; error?: string; slug?: string }> {
    const res = await fetch(`${API_BASE}/api/businesses/${slug}`, {
      method: 'PUT',
      headers: withCsrf({ 'content-type': 'application/json' }),
      credentials: 'include',
      body: JSON.stringify(data),
      signal,
    });
    const result = await res.json();
    if (!res.ok) return { ok: false, error: result.error || 'Error al actualizar' };
    return { ok: true, slug: result.slug };
  },
};

export async function register(data: { email: string; password: string; name: string; surname: string; phone?: string }) {
  const res = await fetch(`${API_BASE}/api/auth/register`, {
    method: 'POST', headers: withCsrf({ 'content-type': 'application/json' }),
    credentials: 'include',
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function login(email: string, password: string) {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST', headers: withCsrf({ 'content-type': 'application/json' }),
    credentials: 'include',
    body: JSON.stringify({ email, password }),
  });
  return res.json();
}

export async function refreshToken() {
  const res = await fetch(`${API_BASE}/api/auth/refresh`, {
    method: 'POST', credentials: 'include',
  });
  return res.json();
}

export async function logout() {
  const res = await fetch(`${API_BASE}/api/auth/logout`, {
    method: 'POST', headers: withCsrf(), credentials: 'include',
  });
  return res.json();
}

export async function forgotPassword(email: string) {
  const res = await fetch(`${API_BASE}/api/auth/forgot-password`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  return res.json();
}

export async function verifyResetCode(email: string, code: string) {
  const res = await fetch(`${API_BASE}/api/auth/verify-reset-code`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, code }),
  });
  return res.json();
}

export async function resetPassword(token: string, password: string) {
  const res = await fetch(`${API_BASE}/api/auth/reset-password`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ token, password }),
  });
  return res.json();
}

/* ── Business auth password reset ── */

export async function businessForgotPassword(email: string) {
  const res = await fetch(`${API_BASE}/api/business/auth/forgot-password`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  return res.json();
}

export async function businessVerifyResetCode(email: string, code: string) {
  const res = await fetch(`${API_BASE}/api/business/auth/verify-reset-code`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, code }),
  });
  return res.json();
}

export async function businessResetPassword(token: string, password: string) {
  const res = await fetch(`${API_BASE}/api/business/auth/reset-password`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ token, password }),
  });
  return res.json();
}

export async function getProfile() {
  if (FF_NETLIFY) return { user: MOCK_USER };
  const res = await fetchWithAuth(`${API_BASE}/api/auth/me`);
  return res.json();
}

export async function updateProfile(data: { name?: string; surname?: string; phone?: string; avatar?: string }) {
  if (FF_NETLIFY) return { ...MOCK_USER, ...data };
  const res = await fetchWithAuth(`${API_BASE}/api/auth/me`, {
    method: 'PATCH',
    headers: withCsrf({ 'content-type': 'application/json' }),
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function getMyOrders(signal?: AbortSignal) {
  if (FF_NETLIFY) return [];
  const res = await fetchWithAuth(`${API_BASE}/api/orders/mine`, { signal });
  return res.json();
}

export async function createMpPreference(slug: string, orderId: string, total: string, marketplace_fee: number) {
  if (FF_NETLIFY) return { init_point: "https://www.mercadopago.com.ar/checkout/v1/redirect?pref_id=mock" };
  const res = await fetch(`${API_BASE}/api/mp/create-preference`, {
    method: 'POST',
    headers: withCsrf({ 'content-type': 'application/json' }),
    credentials: 'include',
    body: JSON.stringify({ slug, orderId, total, marketplace_fee }),
  });
  return res.json();
}

export async function initMpPayment(slug: string, items: string, total: string, marketplace_fee?: number) {
  if (FF_NETLIFY) return { init_point: "https://www.mercadopago.com.ar/checkout/v1/redirect?pref_id=mock" };
  const res = await fetch(`${API_BASE}/api/mp/init-payment`, {
    method: 'POST',
    headers: withCsrf({ 'content-type': 'application/json' }),
    credentials: 'include',
    body: JSON.stringify({ slug, items, total, marketplace_fee }),
  });
  return res.json();
}

export async function confirmMpPayment(pendingId: string, preferenceId?: string) {
  const params = new URLSearchParams({ pending: pendingId });
  if (preferenceId) params.set('preference_id', preferenceId);
  const res = await fetch(`${API_BASE}/api/mp/confirm-payment?${params}`, {
    credentials: 'include',
  });
  return res.json();
}

/* ── Favorites ── */

export async function getFavorites(): Promise<string[]> {
  const res = await fetch(`${API_BASE}/api/favorites`, {
    credentials: 'include',
  });
  if (!res.ok) return [];
  return res.json();
}

export async function getFavoriteBusinesses() {
  const res = await fetch(`${API_BASE}/api/favorites/businesses`, {
    credentials: 'include',
  });
  if (!res.ok) return [];
  return res.json();
}

export async function addFavorite(businessId: string) {
  await fetch(`${API_BASE}/api/favorites/${businessId}`, {
    method: 'POST',
    credentials: 'include',
    headers: withCsrf(),
  });
}

export async function removeFavorite(businessId: string) {
  await fetch(`${API_BASE}/api/favorites/${businessId}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: withCsrf(),
  });
}

/* ── Business profile & password change ── */

export async function getBusinessProfile() {
  const res = await fetch(`${API_BASE}/api/business/auth/profile`, {
    credentials: 'include',
  });
  return res.json();
}

export async function updateBusinessProfile(data: { name?: string; surname?: string; phone?: string; avatar?: string }) {
  const res = await fetch(`${API_BASE}/api/business/auth/profile`, {
    method: 'PATCH',
    headers: withCsrf({ 'content-type': 'application/json' }),
    credentials: 'include',
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function businessChangePasswordCode() {
  const res = await fetch(`${API_BASE}/api/business/auth/change-password-code`, {
    method: 'POST',
    headers: withCsrf(),
    credentials: 'include',
  });
  return res.json();
}

export async function businessChangePassword(code: string, newPassword: string) {
  const res = await fetch(`${API_BASE}/api/business/auth/change-password`, {
    method: 'POST',
    headers: withCsrf({ 'content-type': 'application/json' }),
    credentials: 'include',
    body: JSON.stringify({ code, newPassword }),
  });
  return res.json();
}

/* ── Registration Request (público, sin CSRF) ── */

export interface RegistrationRequestData {
  business_name: string;
  owner_name: string;
  email: string;
  phone: string;
  website?: string; // honeypot
  _ts?: number;    // timestamp anti-bot
}

export async function submitRegistrationRequest(data: RegistrationRequestData): Promise<{ ok: boolean; error?: string; warning?: string }> {
  const res = await fetch(`${API_BASE}/api/registration-request`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) return { ok: false, error: result.error || 'Error al enviar solicitud' };
  return { ok: true, warning: result.warning || undefined };
}

export async function verifyRegistrationRequest(token: string): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch(`${API_BASE}/api/registration-request/verify`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ token }),
  });
  const result = await res.json();
  if (!res.ok) return { ok: false, error: result.error || 'Error al verificar' };
  return { ok: true };
}

export async function placeOrder(businessSlug: string, items: string, total: string, cartToken: number, paymentMethod?: string) {
  if (FF_NETLIFY) return { orderId: "mock-order-1", token: "mock-token-123" };
  const res = await fetchWithAuth(`${API_BASE}/api/businesses/${businessSlug}/orders`, {
    method: 'POST',
    headers: withCsrf({ 'content-type': 'application/json' }),
    body: JSON.stringify({ items, total, cartToken, paymentMethod }),
  });
  return res.json();
}
