import { memo } from "react";
import { Link } from "react-router-dom";
import { Package, Clock, ExternalLink, RotateCcw } from "lucide-react";
import { STATUS_COLORS, STATUS_LABELS } from "../constants";
import { formatDate } from "../utils";
import type { OrderStatus } from "../../../utils/orders";
import styles from "../MyOrdersPage.module.css";

interface OrderCardProps {
  order: OrderStatus;
  isHistory: boolean;
}

export const OrderCard = memo(function OrderCard({
  order,
  isHistory,
}: OrderCardProps) {
  return (
    <div className={styles.order_card}>
      <div className={styles.order_card_body}>
        <div className={styles.order_info}>
          <span className={styles.order_business}>
            {order.business_name || order.business_slug}
          </span>
          <div className={styles.order_meta}>
            <Package size={16} />
            <span
              className={styles.badge}
              style={{ background: STATUS_COLORS[order.status] || "#9ca3af" }}
            >
              {STATUS_LABELS[order.status] || order.status}
            </span>
          </div>
          <div className={styles.order_meta}>
            <Clock size={16} />
            <span className={styles.order_date}>
              {formatDate(order.created_at)}
            </span>
          </div>
        </div>
        <div className={styles.order_total}>${order.total}</div>
      </div>

      <div className={styles.order_actions}>
        <Link to={`/pedido/${order.token}`} className={styles.order_action_btn}>
          <ExternalLink size={16} />
          Ver mi pedido
        </Link>
        {isHistory && (
          <Link
            to={`/directorio?slug=${order.business_slug}`}
            className={styles.order_action_btn_primary}
          >
            <RotateCcw size={16} />
            Volver a pedir
          </Link>
        )}
      </div>
    </div>
  );
});
