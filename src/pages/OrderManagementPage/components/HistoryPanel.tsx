import { useState, useEffect, useCallback } from "react";
import { ChevronDown, ChevronUp, Phone } from "lucide-react";
import clsx from "clsx";
import styles from "../OrderManagementPage.module.css";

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

interface HistoryItem {
  name?: string;
  price?: string;
  quantity: number;
}

function parseItems(raw: string | unknown[]): HistoryItem[] {
  if (Array.isArray(raw)) return raw as HistoryItem[];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function fmtTime(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

interface HistoryPanelProps {
  slug: string;
  fetchHistory: (from: string, to: string) => Promise<HistoryResult>;
}

const HistoryPanel = ({ fetchHistory }: HistoryPanelProps) => {
  const [currentDate, setCurrentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [data, setData] = useState<HistoryResult | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const result = await fetchHistory(currentDate, currentDate);
    setData(result);
    setLoading(false);
  }, [currentDate, fetchHistory]);

  useEffect(() => {
    load();
  }, [load]);

  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentDate(e.target.value);
  };

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const today = new Date().toISOString().slice(0, 10);
  const orders = data?.orders || [];
  const total = data?.total || 0;

  return (
    <div>
      <h2 className={styles.history_title}>📋 Historial de pedidos</h2>

      {/* Date selector — calendario nativo */}
      <div className={styles.history_date_row}>
        <input
          type="date"
          className={styles.history_date_input}
          value={currentDate}
          onChange={handleDateChange}
          max={today}
        />
      </div>

      {loading ? (
        <p className={styles.history_loading}>Cargando...</p>
      ) : orders.length === 0 ? (
        <div className={styles.history_empty}>
          <p>No hay pedidos para esta fecha</p>
        </div>
      ) : (
        <div className={styles.history_list}>
          {orders.map((order) => {
            const items = parseItems(order.items);
            const totalQty = items.reduce((s, i) => s + i.quantity, 0);
            const statusLabel =
              order.status === "listo"
                ? "Listo"
                : order.status === "entregado"
                  ? "Entregado"
                  : order.status;
            const paymentLabel =
              order.payment_method === "delivery"
                ? "delivery"
                : order.payment_method === "local"
                  ? "retiro"
                  : "";

            const isExpanded = expandedId === order.id;

            return (
              <div key={order.id} className={styles.history_row_wrapper}>
                <div
                  className={clsx(styles.history_row, isExpanded && styles.history_row_expanded)}
                  onClick={() => toggleExpand(order.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") toggleExpand(order.id); }}
                >
                  <div className={styles.history_row_left}>
                    <span className={styles.history_time}>{fmtTime(order.created_at)}</span>
                    <div className={styles.history_row_info}>
                      <span className={styles.history_customer}>
                        {order.customer_name}
                        {order.customer_surname ? ` ${order.customer_surname}` : ""}
                      </span>
                      <span className={styles.history_meta}>
                        {totalQty} producto{totalQty !== 1 ? "s" : ""}
                        {paymentLabel && <> · {paymentLabel}</>}
                        {order.customer_phone && (
                          <>
                            {" · "}
                            <Phone size={11} />
                            {order.customer_phone}
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                  <div className={styles.history_row_right}>
                    <span className={styles.history_status} data-status={order.status}>
                      {statusLabel}
                    </span>
                    <span className={styles.history_amount}>${Number(order.total).toLocaleString("es-AR")}</span>
                    <span className={styles.history_expand_icon}>
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </span>
                  </div>
                </div>

                {isExpanded && (
                  <div className={styles.history_items}>
                    {items.map((item, i) => (
                      <div key={i} className={styles.history_item}>
                        <span className={styles.history_item_qty}>{item.quantity}</span>
                        <span className={styles.history_item_dot}>·</span>
                        <span className={styles.history_item_name}>{item.name}</span>
                        <span className={styles.history_item_price}>
                          ${Number(item.price).toLocaleString("es-AR")}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {orders.length > 0 && (
        <div className={styles.history_total_row}>
          <span>Total del día</span>
          <span className={styles.history_total_amount}>
            ${Number(total).toLocaleString("es-AR")}
          </span>
        </div>
      )}
    </div>
  );
};

export default HistoryPanel;
