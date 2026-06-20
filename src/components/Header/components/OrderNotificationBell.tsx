import { useState } from "react";
import { Link } from "react-router-dom";
import { Bell, CheckCheck, Trash2 } from "lucide-react";
import { useNotifications } from "../../../contexts/NotificationContext";
import { useClickOutside } from "../hooks/useClickOutside";
import styles from "../Header.module.css";

export const OrderNotificationBell = () => {
  const { unreadCount, notifications, markAllRead, markOrderRead, clearRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useClickOutside(() => setOpen(false));

  const readCount = notifications.filter((n) => n.read).length;

  const toggle = () => setOpen((prev) => !prev);

  return (
    <div className={styles.notif_bell_wrap} ref={ref}>
      <button
        className={styles.notif_bell_btn}
        onClick={toggle}
        aria-label="Notificaciones"
        data-has-unread={unreadCount > 0 ? "true" : undefined}
      >
        <Bell size={23} />
        {unreadCount > 0 && <span className={styles.notif_dot} />}
      </button>

      {open && (
        <div className={styles.notif_panel}>
          <div className={styles.notif_panel_header}>
            <span className={styles.notif_panel_title}>Notificaciones</span>
            <div className={styles.notif_panel_actions}>
              {unreadCount > 0 && (
                <button className={styles.notif_mark_read} onClick={markAllRead} title="Marcar todas como leídas">
                  Leído <CheckCheck size={16} />
                </button>
              )}
              {readCount > 0 && (
                <button className={styles.notif_clear_read} onClick={clearRead} title="Limpiar leídas">
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          </div>

          {notifications.length === 0 ? (
            <div className={styles.notif_empty}>Sin notificaciones</div>
          ) : (
            <div className={styles.notif_list}>
              {notifications.map((n) => (
                <Link
                  key={n.id}
                  to={n.token ? `/pedido/${n.token}` : "/mis-pedidos"}
                  className={`${styles.notif_item} ${!n.read ? styles.notif_item_unread : ""}`}
                  onClick={() => {
                    markOrderRead(n.orderId);
                    setOpen(false);
                  }}
                >
                  <div className={styles.notif_item_badge}>
                    <span
                      className={styles.notif_item_dot}
                      data-status={n.status}
                    />
                  </div>
                  <div className={styles.notif_item_content}>
                    <span className={styles.notif_item_business}>
                      {n.businessName}
                    </span>
                    <span className={styles.notif_item_status}>
                      {n.status === "en_preparacion"
                        ? "Pedido en preparación"
                        : "Pedido listo"}
                    </span>
                  </div>
                  {!n.read && <span className={styles.notif_unread_indicator} />}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
