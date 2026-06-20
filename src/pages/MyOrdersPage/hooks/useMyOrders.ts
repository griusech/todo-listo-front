import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import { useNotifications } from "../../../contexts/NotificationContext";
import { getMyOrders } from "../../../api";
import { getBusinessesFromOrders } from "../utils";
import { ACTIVE_STATUSES, HISTORY_STATUSES } from "../constants";
import type { OrderStatus } from "../../../utils/orders";

export interface UseMyOrdersReturn {
  authLoading: boolean;
  orders: OrderStatus[];
  loading: boolean;
  error: string;
  activeOrders: OrderStatus[];
  historyOrders: OrderStatus[];
  businesses: { slug: string; name: string }[];
  refresh: () => void;
}

export function useMyOrders(): UseMyOrdersReturn {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { socket } = useNotifications();
  const [orders, setOrders] = useState<OrderStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const abortRef = useRef<AbortController | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = () => setRefreshKey((k) => k + 1);

  /* Redirigir si no hay sesión */
  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/iniciar-sesion?redirect=/mis-pedidos", { replace: true });
    }
  }, [user, authLoading, navigate]);

  /* Fetch inicial de pedidos con abort controller */
  useEffect(() => {
    if (!user) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const fetchOrders = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await getMyOrders(controller.signal);
        if (controller.signal.aborted) return;
        if (data.error) {
          setError(data.error);
          return;
        }
        setOrders(Array.isArray(data) ? data : []);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError("Error al cargar los pedidos");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchOrders();

    return () => controller.abort();
  }, [user, refreshKey]);

  /* Socket — consumo del provider central, sin abrir conexión propia */
  useEffect(() => {
    if (!socket) return;

    const handleNewOrder = (data: OrderStatus) => {
      setOrders((prev) => [data, ...prev]);
    };

    const handleOrderUpdated = (data: OrderStatus) => {
      setOrders((prev) => {
        const exists = prev.some((o) => o.id === data.id);
        if (exists) return prev.map((o) => (o.id === data.id ? data : o));
        if (data.status !== "listo") return [data, ...prev];
        return prev;
      });
    };

    socket.on("new_order", handleNewOrder);
    socket.on("order_updated", handleOrderUpdated);

    return () => {
      socket.off("new_order", handleNewOrder);
      socket.off("order_updated", handleOrderUpdated);
    };
  }, [socket]);

  /* Datos derivados */
  const activeOrders = useMemo(
    () =>
      orders.filter((o) =>
        (ACTIVE_STATUSES as readonly string[]).includes(o.status),
      ),
    [orders],
  );

  const historyOrders = useMemo(
    () =>
      orders.filter((o) =>
        (HISTORY_STATUSES as readonly string[]).includes(o.status),
      ),
    [orders],
  );

  const businesses = useMemo(() => getBusinessesFromOrders(orders), [orders]);

  return {
    authLoading,
    orders,
    loading,
    error,
    activeOrders,
    historyOrders,
    businesses,
    refresh,
  };
}
