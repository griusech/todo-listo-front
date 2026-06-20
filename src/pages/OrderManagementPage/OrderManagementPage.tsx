import { useState, useCallback } from "react";
import { Button, ConfirmModal, Spinner } from "../../components/ui";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, ClipboardList, LogOut } from "lucide-react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { useOrderManagement } from "./hooks/useOrderManagement";
import { OrderCard } from "./components/OrderCard";
import HistoryPanel from "./components/HistoryPanel";
import { COLUMNS } from "./constants";
import styles from "./OrderManagementPage.module.css";

const STORAGE_KEY_CONFIRM = (slug: string) => `confirm-listo-${slug}`;

function loadConfirmEnabled(slug: string): boolean {
  try {
    const stored = localStorage.getItem(STORAGE_KEY_CONFIRM(slug));
    return stored !== null ? stored === "true" : true;
  } catch {
    return true;
  }
}

const OrderManagementPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [showHistory, setShowHistory] = useState(false);
  const [pendingListo, setPendingListo] = useState<{ orderId: string } | null>(null);
  const [confirmEnabled, setConfirmEnabled] = useState(() =>
    slug ? loadConfirmEnabled(slug) : true,
  );
  const {
    businessName,
    authenticated,
    checkingSession,
    orders,
    loading,
    updatingId,
    ordersByStatus,
    handleStatusChange,
    fetchHistory,
  } = useOrderManagement(slug);

  // Persiste el toggle en localStorage
  const handleToggleConfirm = useCallback(() => {
    setConfirmEnabled((prev) => {
      const next = !prev;
      if (slug) {
        try {
          localStorage.setItem(STORAGE_KEY_CONFIRM(slug), String(next));
        } catch { /* storage no disponible */ }
      }
      return next;
    });
  }, [slug]);

  const handleStatusChangeWithConfirm = useCallback(
    (orderId: string, newStatus: string) => {
      if (newStatus === "listo" && confirmEnabled) {
        setPendingListo({ orderId });
        return;
      }
      handleStatusChange(orderId, newStatus);
    },
    [handleStatusChange, confirmEnabled],
  );

  const handleConfirmListo = useCallback(() => {
    if (!pendingListo) return;
    handleStatusChange(pendingListo.orderId, "listo");
    setPendingListo(null);
  }, [pendingListo, handleStatusChange]);

  const handleCancelListo = useCallback(() => {
    setPendingListo(null);
  }, []);

  const handleBusinessLogout = useCallback(async () => {
    try {
      await fetch("/api/business/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // Si falla, igual limpiamos y redirigimos
    }
    // Limpiar credenciales de sessionStorage
    // Limpiar datos de sesión en sessionStorage
    if (slug) {
      const STORAGE_PREFIX = "gestion";
      const storageKey = (field: string) => `${STORAGE_PREFIX}-${slug}-${field}`;
      sessionStorage.removeItem(storageKey("token"));
    }
    navigate("/gestionar", { replace: true });
  }, [slug, navigate]);

  const handleDragEnd = useCallback(
    (result: { draggableId: string; source: { droppableId: string }; destination: { droppableId: string } | null }) => {
      if (!result.destination) return;
      if (result.source.droppableId === result.destination.droppableId) return;
      handleStatusChangeWithConfirm(result.draggableId, result.destination.droppableId);
    },
    [handleStatusChangeWithConfirm],
  );

  if (!slug) {
    return (
      <div className={styles.container}>
        <p>Slug no válido</p>
      </div>
    );
  }

  if (checkingSession) {
    return (
      <div className={styles.container}>
        <div className={styles.card} style={{ display: "flex", justifyContent: "center", padding: "3rem" }}>
          <Spinner />
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <Link to="/" className={styles.back_link}>
            <ArrowLeft size={16} /> Volver
          </Link>
          <h1 className={styles.title}>
            {businessName || "Gestión de pedidos"}
          </h1>
          <p className={styles.subtitle}>Iniciá sesión para gestionar tus pedidos</p>

          <Link to="/gestionar">
            <Button variant="primary" type="button">
              Iniciar sesión
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.header}>
            <div className={styles.header_top}>
              <a href={`/gestionar/${slug}`} className={styles.back_link}>
                <ArrowLeft size={16} /> Panel de gestión
              </a>
              <div className={styles.header_actions}>
                <button
                  className={styles.history_toggle_btn}
                  onClick={() => setShowHistory((prev) => !prev)}
                >
                  <ClipboardList size={16} />
                  {showHistory ? "Volver al board" : "Historial"}
                </button>
                <button
                  className={styles.logout_btn}
                  onClick={handleBusinessLogout}
                  type="button"
                  title="Cerrar sesión"
                >
                  <LogOut size={16} />
                </button>
              </div>
            </div>
            <h1 className={styles.title}>{businessName}</h1>
            {!showHistory && (
              <p className={styles.subtitle}>Pedidos recibidos</p>
            )}
          </div>

          {!showHistory && (
            <div className={styles.confirm_toggle_row}>
              <label className={styles.confirm_toggle_label} htmlFor="confirm-listo-toggle">
                Mostrar confirmación al marcar como Listo
              </label>
              <label className={styles.toggle}>
                <input
                  id="confirm-listo-toggle"
                  type="checkbox"
                  checked={confirmEnabled}
                  onChange={handleToggleConfirm}
                />
                <span className={styles.toggle_track}>
                  <span className={styles.toggle_thumb} />
                </span>
              </label>
            </div>
          )}

          {showHistory ? (
            slug && <HistoryPanel slug={slug} fetchHistory={fetchHistory} />
          ) : loading ? (
            <p className={styles.loading_text}>Cargando pedidos...</p>
          ) : (
            <DragDropContext onDragEnd={handleDragEnd}>
              <div className={styles.board}>
                {COLUMNS.map((col) => {
                  const colOrders = ordersByStatus[col.key] || [];
                  const Icon = col.icon;
                  return (
                    <Droppable droppableId={col.key} key={col.key}>
                      {(provided) => (
                        <div className={styles.column}>
                          <div
                            className={styles.column_header}
                            style={{ background: col.bg, borderBottomColor: col.color }}
                          >
                            <Icon size={16} style={{ color: col.color }} />
                            <span className={styles.column_title}>{col.label}</span>
                            {colOrders.length > 0 && (
                              <span
                                className={styles.column_count}
                                style={{ background: col.color }}
                              >
                                {colOrders.length}
                              </span>
                            )}
                          </div>

                          <div
                            ref={provided.innerRef}
                            {...provided.droppableProps}
                            className={styles.column_body}
                          >
                            {colOrders.length > 0 ? (
                              colOrders.map((order, index) => (
                                <Draggable
                                  key={order.id}
                                  draggableId={order.id}
                                  index={index}
                                >
                                  {(provided, snapshot) => (
                                    <div
                                      ref={provided.innerRef}
                                      {...provided.draggableProps}
                                      {...provided.dragHandleProps}
                                      className={
                                        snapshot.isDragging
                                          ? styles.ticket_dragging
                                          : undefined
                                      }
                                      style={provided.draggableProps.style}
                                    >
                                      <OrderCard
                                        order={order}
                                        isUpdating={updatingId === order.id}
                                        onStatusChange={handleStatusChangeWithConfirm}
                                      />
                                    </div>
                                  )}
                                </Draggable>
                              ))
                            ) : (
                              <div className={styles.column_empty}>
                                <p>Sin pedidos</p>
                              </div>
                            )}
                            {provided.placeholder}
                          </div>
                        </div>
                      )}
                    </Droppable>
                  );
                })}
              </div>
            </DragDropContext>
          )}
        </div>
      </div>

      <ConfirmModal
        open={!!pendingListo}
        title="Marcar pedido como Listo"
        message="Una vez que marcás este pedido como Listo, el cambio no se puede revertir. ¿Estás seguro?"
        confirmLabel="Sí, Todo Listo"
        cancelLabel="Cancelar"
        variant="warning"
        onConfirm={handleConfirmListo}
        onCancel={handleCancelListo}
      />
    </>
  );
};

export default OrderManagementPage;
