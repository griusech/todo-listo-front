import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Store, MoreHorizontal, ShoppingBag, Bell, CheckCheck, Trash2 } from "lucide-react";
import { useAuth } from "../../../contexts/AuthContext";
import { useNotifications } from "../../../contexts/NotificationContext";
import { isStandalonePath } from "../utils";
import styles from "./BottomNav.module.css";

export const BottomNav = () => {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { unreadCount, notifications, markAllRead, markOrderRead, clearRead } = useNotifications();
  const [panelOpen, setPanelOpen] = useState(false);
  const readCount = notifications.filter((n) => n.read).length;

  const items = useMemo(() => [
    { path: "/directorio", label: "Inicio", icon: Store, requiresAuth: false },
    { path: "/mis-pedidos", label: "Mis pedidos", icon: ShoppingBag, requiresAuth: false },
    { path: null, label: "Avisos", icon: Bell, requiresAuth: true, action: "notifications" as const },
    { path: "/mas", label: "Más", icon: MoreHorizontal, requiresAuth: true },
  ], []);

  // Ocultar en home, en /directorio si no hay sesión, y pantallas completas
  if (
    location.pathname === "/" ||
    (location.pathname === "/directorio" && !isAuthenticated) ||
    isStandalonePath(location.pathname)
  ) return null;

  return (
    <>
      <nav className={styles.bottom_nav} aria-label="Navegación principal">
        <div className={styles.inner}>
          {items.map((item) => {
            if (item.requiresAuth && !isAuthenticated) return null;

            const Icon = item.icon;
            const isActive = item.path !== null && location.pathname === item.path;

            const content = (
              <>
                <Icon
                  size={22}
                  className={styles.icon}
                  fill={isActive ? "currentColor" : "none"}
                />
                <span className={styles.label}>{item.label}</span>
              </>
            );

            if (item.action === "notifications") {
              return (
                <button
                  key={item.label}
                  className={`${styles.nav_item} ${panelOpen ? styles.active : ""}`}
                  onClick={() => setPanelOpen((prev) => !prev)}
                  aria-label="Notificaciones"
                >
                  {content}
                  {unreadCount > 0 && (
                    <span className={styles.notif_badge_bottom} />
                  )}
                </button>
              );
            }

            return (
              <Link
                key={item.path}
                to={item.path!}
                className={`${styles.nav_item} ${isActive ? styles.active : ""}`}
                aria-label={item.label}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon
                  size={22}
                  className={styles.icon}
                  fill={isActive ? "currentColor" : "none"}
                />
                <span className={styles.label}>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {panelOpen && (
        <>
          <div className={styles.notif_overlay} onClick={() => setPanelOpen(false)} />
          <div className={styles.notif_panel_bottom}>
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
                      setPanelOpen(false);
                    }}
                  >
                    <div className={styles.notif_item_badge}>
                      <span className={styles.notif_item_dot} data-status={n.status} />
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
        </>
      )}
    </>
  );
};
