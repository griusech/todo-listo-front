import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { io, type Socket } from "socket.io-client";
import { api } from "../../../api";
import { listOrders, updateOrderStatus } from "../../../utils/orders";
import type { OrderStatus } from "../../../utils/orders";

interface HistoryOrder {
  id: string;
  customer_name: string;
  customer_surname: string;
  customer_phone: string;
  items: string;
  total: string;
  status: string;
  created_at: string;
  payment_method: string;
}

interface HistoryResult {
  orders: HistoryOrder[];
  total: number;
  from: string;
  to: string;
}

interface UseOrderManagementReturn {
  businessName: string;
  authenticated: boolean;
  checkingSession: boolean;
  orders: OrderStatus[];
  loading: boolean;
  updatingId: string | null;
  ordersByStatus: Record<string, OrderStatus[]>;
  handleStatusChange: (orderId: string, newStatus: string) => Promise<void>;
  fetchHistory: (from: string, to: string) => Promise<HistoryResult>;
}

export function useOrderManagement(
  slug: string | undefined,
): UseOrderManagementReturn {
  const [businessName, setBusinessName] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [orders, setOrders] = useState<OrderStatus[]>([]);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [businessSessionId, setBusinessSessionId] = useState("");

  // Aborta cualquier operación async pendiente al desmontar
  const abortRef = useRef<AbortController | null>(null);
  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  // Verificar sesión business al montar
  useEffect(() => {
    if (!slug) {
      setCheckingSession(false);
      return;
    }

    let cancelled = false;

    fetch("/api/business/auth/verify", {
      method: "POST",
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data.ok && data.hasBusiness && data.slug === slug) {
          setAuthenticated(true);
          setBusinessSessionId(data.sessionId || "");
        }
      })
      .catch(() => {
        // Sesión no disponible
      })
      .finally(() => {
        if (!cancelled) setCheckingSession(false);
      });

    return () => { cancelled = true; };
  }, [slug]);

  // Agrupa pedidos por estado para el kanban
  const ordersByStatus = useMemo(() => {
    const groups: Record<string, OrderStatus[]> = {
      pendiente: [],
      en_preparacion: [],
      listo: [],
    };
    for (const o of orders) {
      if (groups[o.status]) groups[o.status].push(o);
    }
    return groups;
  }, [orders]);

  // Fetch nombre del comercio al montar
  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    api
      .getBusiness(slug)
      .then((b) => {
        if (!cancelled) setBusinessName(b.name);
      })
      .catch(() => {
        if (!cancelled) setBusinessName(slug);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  // Carga inicial vía HTTP + updates en tiempo real vía Socket.IO
  useEffect(() => {
    if (!authenticated || !slug) return;

    let cancelled = false;
    let httpDataReceived = false;
    setLoading(true);

    // Fuente de verdad confiable para la carga inicial
    listOrders(slug).then((result) => {
      if (!cancelled) {
        httpDataReceived = true;
        if (result.orders) setOrders(result.orders);
        setLoading(false);
      }
    });

    // Socket para actualizaciones en tiempo real
    const socket: Socket = io(undefined, {
      auth: { slug, businessSession: businessSessionId },
      transports: ["websocket", "polling"],
      withCredentials: true,
    });

    // Solo usar el evento 'orders' inicial si HTTP no respondió todavía
    socket.on("orders", (data: OrderStatus[]) => {
      if (!cancelled) {
        if (!httpDataReceived) {
          setOrders(data);
          setLoading(false);
        }
        // Si HTTP ya respondió, ignoramos el evento inicial del socket
        // y solo usamos el socket para updates posteriores
      }
    });

    socket.on("new_order", (data: OrderStatus) => {
      setOrders((prev) => [data, ...prev]);
      try {
        new Audio("/pedido-nuevo.mp3").play();
      } catch {
        // Silencioso si el browser requiere interacción previa
      }
    });

    socket.on("order_updated", (data: { id: string; status: string }) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === data.id ? { ...o, status: data.status } : o)),
      );
    });

    socket.on("auto_archived", () => {
      setOrders((prev) => prev.filter((o) => o.status !== "entregado"));
    });

    socket.on("connect_error", () => {
      if (!cancelled) setLoading(false);
    });

    return () => {
      cancelled = true;
      socket.disconnect();
    };
  }, [authenticated, slug]);

  const fetchHistory = useCallback(async (from: string, to: string): Promise<HistoryResult> => {
    if (!slug) return { orders: [], total: 0, from, to };

    const res = await fetch(
      `${import.meta.env.VITE_API_URL || ""}/api/businesses/${slug}/orders/history?from=${from}&to=${to}`,
      { credentials: "include" },
    );
    if (!res.ok) return { orders: [], total: 0, from, to };
    return res.json();
  }, [slug]);

  const handleStatusChange = useCallback(
    async (orderId: string, newStatus: string) => {
      if (!slug) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setUpdatingId(orderId);

      const result = await updateOrderStatus(slug, orderId, newStatus, controller.signal);

      if (controller.signal.aborted) return;

      if (!result.ok) {
        if (result.error?.toLowerCase().includes("sesión") || result.error?.toLowerCase().includes("autorizado")) {
          setAuthenticated(false);
        }
        setUpdatingId(null);
        return;
      }

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)),
      );
      setUpdatingId(null);
    },
    [slug],
  );

  return {
    businessName,
    authenticated,
    checkingSession,
    orders,
    loading,
    updatingId,
    ordersByStatus,
    handleStatusChange,
    fetchHistory,
  };
}
