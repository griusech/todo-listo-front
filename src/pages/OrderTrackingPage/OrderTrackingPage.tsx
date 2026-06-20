import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { io, type Socket } from "socket.io-client";
import { Package, ChefHat, CheckCircle, ArrowLeft } from "lucide-react";
import { Button } from "../../components/ui";
import type { OrderStatus } from "../../utils/orders";
import styles from "./OrderTrackingPage.module.css";

const STATUS_FLOW = ["pendiente", "en_preparacion", "listo"] as const;

const STATUS_CONFIG: Record<
  string,
  { icon: typeof Package; label: string; color: string }
> = {
  pendiente: { icon: Package, label: "Pendiente", color: "#f59e0b" },
  en_preparacion: { icon: ChefHat, label: "En preparación", color: "#0891b2" },
  listo: { icon: CheckCircle, label: "Listo", color: "#10b981" },
};

const OrderTrackingPage = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<OrderStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      setError("Token no válido");
      setLoading(false);
      return;
    }

    let receivedData = false;

    const socket: Socket = io(undefined, {
      auth: { orderToken: token },
      transports: ["websocket", "polling"],
    });

    socket.on("order", (data: OrderStatus) => {
      receivedData = true;
      setOrder(data);
      setLoading(false);
    });

    socket.on("status", (data: { status: string }) => {
      setOrder((prev) => (prev ? { ...prev, status: data.status } : prev));
    });

    socket.on("connect_error", () => {
      if (!receivedData) {
        socket.disconnect();
        setError("Pedido no encontrado");
        setLoading(false);
      }
    });

    return () => { socket.disconnect(); };
  }, [token]);

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <p className={styles.loading}>Buscando pedido...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.not_found}>
            <Package size={48} className={styles.not_found_icon} />
            <h2>Pedido no encontrado</h2>
            <p>
              {error ||
                "El pedido que buscás no existe o el link es incorrecto."}
            </p>
            <Link to="/" className={styles.back_link}>
              <ArrowLeft size={16} /> Volver al inicio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const jsonItems = (() => {
    try {
      return typeof order.items === "string"
        ? JSON.parse(order.items)
        : order.items;
    } catch {
      return [];
    }
  })();

  const currentIdx = STATUS_FLOW.indexOf(
    order.status as (typeof STATUS_FLOW)[number],
  );

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <Button variant="ghost" onClick={() => navigate(-1)} className={styles.back_link}>
          <ArrowLeft size={16} /> Volver
        </Button>

        <h1 className={styles.title}>Estado del pedido</h1>

        {/* Timeline */}
        <div className={styles.timeline}>
          {STATUS_FLOW.map((s, idx) => {
            const config = STATUS_CONFIG[s];
            const Icon = config.icon;
            const isComplete = idx <= currentIdx;
            const isCurrent = idx === currentIdx;

            return (
              <div
                key={s}
                className={`${styles.step} ${isComplete ? styles.step_complete : ""} ${isCurrent ? styles.step_current : ""}`}
              >
                <div className={styles.step_icon_wrap}>
                  <Icon size={20} />
                </div>
                <div className={styles.step_info}>
                  <span className={styles.step_label}>{config.label}</span>
                  {isCurrent && (
                    <span className={styles.step_status}>
                      {idx === STATUS_FLOW.length - 1 ? "Listo" : "En proceso"}
                    </span>
                  )}
                </div>
                {idx < STATUS_FLOW.length - 1 && (
                  <div
                    className={`${styles.step_line} ${isComplete ? styles.step_line_complete : ""}`}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Badge */}
        <div
          className={styles.badge}
          style={{
            background: STATUS_CONFIG[order.status]?.color || "#9ca3af",
          }}
        >
          {STATUS_CONFIG[order.status]?.label || order.status}
        </div>

        {/* Order details */}
        <div className={styles.details}>
          <h3>Detalle del pedido</h3>
          <p className={styles.customer}>{order.customer_name}</p>

          <div className={styles.items}>
            {Array.isArray(jsonItems) &&
              jsonItems.map(
                (
                  item: { name: string; price: string; quantity: number },
                  i: number,
                ) => (
                  <div key={i} className={styles.item}>
                    <span className={styles.item_qty}>{item.quantity}x</span>
                    <span className={styles.item_name}>{item.name}</span>
                    <span className={styles.item_price}>${item.price}</span>
                  </div>
                ),
              )}
          </div>

          <div className={styles.total_row}>
            <span>Total</span>
            <span className={styles.total}>${order.total}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTrackingPage;
