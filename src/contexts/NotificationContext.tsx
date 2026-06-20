import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { useLocation } from "react-router-dom";
import { io, type Socket } from "socket.io-client";
import { useAuth } from "./AuthContext";
import { getMyOrders } from "../api";
import type { OrderStatus } from "../utils/orders";

const API_BASE = import.meta.env.VITE_API_URL || "";

export interface Notification {
  id: string;
  orderId: string;
  businessName: string;
  status: string;
  token: string;
  timestamp: number;
  read: boolean;
}

interface NotificationContextValue {
  socket: Socket | null;
  notifications: Notification[];
  unreadCount: number;
  markAllRead: () => void;
  markOrderRead: (orderId: string) => void;
  clearRead: () => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

const NOTIFY_STATUSES = ["en_preparacion", "listo"];
const DISMISSED_KEY = "notifications-dismissed";

function getDismissed(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(DISMISSED_KEY) || "[]"));
  } catch {
    return new Set();
  }
}

function saveDismissed(keys: string[]) {
  const dismissed = getDismissed();
  keys.forEach((k) => dismissed.add(k));
  localStorage.setItem(DISMISSED_KEY, JSON.stringify([...dismissed]));
}

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, accessToken, refreshToken: refreshTokenFn } = useAuth();
  const location = useLocation();
  // No activar notificaciones de cliente en rutas de comercio
  const isBusinessRoute = location.pathname.startsWith("/gestionar");
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);
  const hasFetchedRef = useRef(false);

  /* Conectar socket cuando hay sesión de cliente (no en rutas de comercio) */
  useEffect(() => {
    if (!isAuthenticated || isBusinessRoute) {
      setSocket(null);
      return;
    }

    const s: Socket = io(API_BASE || undefined, {
      withCredentials: true,
      transports: ["websocket", "polling"],
      auth: { token: accessToken },
    });

    setSocket(s);

    return () => {
      s.disconnect();
      setSocket(null);
    };
  }, [isAuthenticated, isBusinessRoute, accessToken]);

  /* Refrescar token periódicamente para mantener el socket autenticado */
  useEffect(() => {
    if (!isAuthenticated || isBusinessRoute) return;

    const interval = setInterval(() => {
      refreshTokenFn();
    }, 10 * 60 * 1000); // cada 10 minutos

    return () => clearInterval(interval);
  }, [isAuthenticated, isBusinessRoute, refreshTokenFn]);

  /* Escuchar cambios de estado y generar notificaciones */
  useEffect(() => {
    if (!socket) return;

    const handleOrderUpdated = (data: OrderStatus) => {
      if (!NOTIFY_STATUSES.includes(data.status)) return;

      // No notificar si el usuario ya descartó esta orden+estado
      if (getDismissed().has(`${data.id}-${data.status}`)) return;

      setNotifications((prev) => {
        // Evitar duplicados: misma orden + mismo estado
        const exists = prev.some(
          (n) => n.orderId === data.id && n.status === data.status,
        );
        if (exists) return prev;

        return [
          {
            id: `${data.id}-${data.status}-${Date.now()}`,
            orderId: data.id,
            businessName: data.business_name || "Comercio",
            status: data.status,
            token: data.token || "",
            timestamp: Date.now(),
            read: false,
          },
          ...prev,
        ];
      });
    };

    socket.on("order_updated", handleOrderUpdated);
    return () => {
      socket.off("order_updated", handleOrderUpdated);
    };
  }, [socket]);

  /* Recuperar notificaciones al montar: pedidos actuales en estado notificable */
  useEffect(() => {
    if (!isAuthenticated || isBusinessRoute) {
      hasFetchedRef.current = false;
      return;
    }

    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;

    const restore = async () => {
      try {
        const data = await getMyOrders();
        const orders: OrderStatus[] = Array.isArray(data) ? data : [];
        const notifiable = orders.filter((o) =>
          NOTIFY_STATUSES.includes(o.status),
        );

        if (notifiable.length === 0) return;

        setNotifications((prev) => {
          const existing = new Set(
            prev.map((n) => `${n.orderId}-${n.status}`),
          );
          const dismissed = getDismissed();
          const newNotifs = notifiable
            .filter((o) => !existing.has(`${o.id}-${o.status}`))
            .filter((o) => !dismissed.has(`${o.id}-${o.status}`))
            .map((o) => ({
              id: `${o.id}-${o.status}-init`,
              orderId: o.id,
              businessName: o.business_name || "Comercio",
              status: o.status,
              token: o.token || "",
              timestamp: Date.now(),
              read: false,
            }));

          if (newNotifs.length === 0) return prev;
          return [...newNotifs, ...prev];
        });
      } catch {
        // Silencio — el socket ya capturará cambios futuros
      }
    };

    restore();
  }, [isAuthenticated, isBusinessRoute]);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const markOrderRead = useCallback((orderId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.orderId === orderId ? { ...n, read: true } : n)),
    );
  }, []);

  const clearRead = useCallback(() => {
    setNotifications((prev) => {
      const read = prev.filter((n) => n.read);
      if (read.length > 0) {
        saveDismissed(read.map((n) => `${n.orderId}-${n.status}`));
      }
      return prev.filter((n) => !n.read);
    });
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const value = useMemo<NotificationContextValue>(
    () => ({
      socket,
      notifications,
      unreadCount,
      markAllRead,
      markOrderRead,
      clearRead,
    }),
    [socket, notifications, unreadCount, markAllRead, markOrderRead, clearRead],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications debe usarse dentro de NotificationProvider");
  return ctx;
}
