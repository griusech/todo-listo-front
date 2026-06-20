import { memo } from 'react';
import { Bike, Store, Phone, CreditCard } from 'lucide-react';
import { Button } from '../../../components/ui';
import type { OrderStatus } from '../../../utils/orders';
import { STATUS_LABELS, NEXT_STATUS, PREV_STATUS } from '../constants';
import styles from '../OrderManagementPage.module.css';

interface OrderCardProps {
  order: OrderStatus;
  isUpdating: boolean;
  onStatusChange: (orderId: string, newStatus: string) => void;
}

function parseOrderItems(items: string | unknown[]): Array<{ name: string; price: string; quantity: number }> {
  if (Array.isArray(items)) return items as never[];
  try {
    return JSON.parse(items as string);
  } catch {
    return [];
  }
}

const PAYMENT_LABELS: Record<string, { label: string; icon: typeof Bike }> = {
  mercadopago: { label: 'Mercado Pago', icon: CreditCard },
  delivery: { label: 'Al delivery', icon: Bike },
  local: { label: 'Pago en local', icon: Store },
};

function fmt(iso: string): string {
  const d = new Date(iso);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const hour = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${day}/${month} ${hour}:${min}`;
}

const OrderCardComponent = ({ order, isUpdating, onStatusChange }: OrderCardProps) => {
  const items = parseOrderItems(order.items);
  const isReady = order.status === 'listo';
  const nextStatus = NEXT_STATUS[order.status];
  const prevStatus = PREV_STATUS[order.status];
  const paymentInfo = order.payment_method ? PAYMENT_LABELS[order.payment_method] : null;
  const totalQty = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className={`${styles.ticket} ${isReady ? styles.ticket_ready : ''}`}>
      {/* ── Fecha: margen superior derecho ── */}
      <div className={styles.ticket_date}>{fmt(order.created_at)}</div>

      {/* ── Items: lo que pidieron, EL contenido ── */}
      <div className={styles.ticket_items}>
        <div className={styles.ticket_items_head}>
          <span className={styles.ticket_items_title}>PEDIDO</span>
          <span className={styles.ticket_items_count}>{totalQty} u.</span>
        </div>

        {items.map((item, i) => (
          <div key={i} className={styles.ticket_item}>
            <span className={styles.ticket_item_qty}>{item.quantity}</span>
            <span className={styles.ticket_item_dot}>·</span>
            <span className={styles.ticket_item_name}>{item.name}</span>
            <span className={styles.ticket_item_price}>
              ${(+item.price * item.quantity).toFixed(2)}
            </span>
          </div>
        ))}
      </div>

      {/* ── Dos columnas: Medio de pago | Total ── */}
      <div className={styles.ticket_footer}>
        {paymentInfo && (
          <div className={styles.ticket_footer_col}>
            <span className={styles.ticket_footer_label}>Medio de pago</span>
            <span className={`${styles.ticket_pill} ${order.payment_method === 'mercadopago' ? styles.ticket_pill_mp : ''}`}>
              <paymentInfo.icon size={15} />
              {paymentInfo.label}
            </span>
            {order.payment_method === 'mercadopago' && (
              <span className={styles.ticket_paid_badge}>Pagado</span>
            )}
          </div>
        )}

        <div className={styles.ticket_footer_col}>
          <span className={styles.ticket_footer_label}>Total</span>
          <span className={styles.ticket_footer_amount}>${order.total}</span>
        </div>
      </div>

      {/* ── Cliente ── */}
      <div className={styles.ticket_customer}>
        <span className={styles.ticket_customer_name}>
          {order.customer_name}
          {order.customer_surname && <> {order.customer_surname}</>}
        </span>
        {order.customer_phone && (
          <span className={styles.ticket_customer_phone}>
            <Phone size={12} />
            {order.customer_phone}
          </span>
        )}
      </div>

      {/* ── Tracking link ── */}
      {order.token && (
        <a
          href={`/pedido/${order.token}`}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.ticket_tracking}
        >
          Ver detalle →
        </a>
      )}

      {/* ── Acciones ── */}
      {(prevStatus || nextStatus) && (
        <div className={styles.ticket_actions}>
          {prevStatus && (
            <Button
              className={`${styles.ticket_btn} ${styles.ticket_btn_back}`}
              onClick={() => onStatusChange(order.id, prevStatus)}
              disabled={isUpdating}
            >
              ← {STATUS_LABELS[prevStatus]}
            </Button>
          )}
          {nextStatus && (
            <Button
              className={`${styles.ticket_btn} ${styles.ticket_btn_next}`}
              onClick={() => onStatusChange(order.id, nextStatus)}
              disabled={isUpdating}
            >
              {STATUS_LABELS[nextStatus]} →
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export const OrderCard = memo(OrderCardComponent, (prev, next) => (
  prev.order.id === next.order.id
  && prev.order.status === next.order.status
  && prev.order.customer_name === next.order.customer_name
  && prev.order.total === next.order.total
  && prev.isUpdating === next.isUpdating
  && prev.onStatusChange === next.onStatusChange
));
