import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { X, CheckCircle, Bike, Store, CreditCard, Landmark } from "lucide-react";
import { Button, Spinner } from "../ui";
import { usePlaceOrder } from "../../hooks/usePlaceOrder";
import { formatPrice } from "../BusinessDirectory/businessDirectory.types";
import styles from "./OrderModal.module.css";

interface OrderModalProps {
  businessSlug: string;
  hasMp: boolean;
  deliveryModes: string[];
  items: string; // JSON string of cart items
  total: string;
  cartToken: number;
  onClose: () => void;
  onSuccess: () => void;
  orderResult?: { orderId: string; token: string } | null;
}

const PAYMENT_OPTIONS = [
  {
    value: "delivery",
    label: "Al delivery",
    description: "Pagás cuando recibís el pedido en tu domicilio",
    icon: Bike,
  },
  {
    value: "local",
    label: "Pago en local",
    description: "Retirás y pagás en el comercio",
    icon: Store,
  },
  {
    value: "mercadopago",
    label: "Mercado Pago",
    description: "Pagá con transferencia o tarjeta desde la app",
    icon: Landmark,
  },
] as const;

const OrderModal = ({
  businessSlug,
  hasMp,
  deliveryModes,
  items,
  total,
  cartToken,
  onClose,
  onSuccess,
  orderResult,
}: OrderModalProps) => {
  const soundedRef = useRef(false);
  const { loading, error, result, trackingUrl, paymentMethod, setPaymentMethod, submit, mpRedirected } =
    usePlaceOrder(businessSlug, items, total, cartToken, onSuccess);

  const paymentOptions = PAYMENT_OPTIONS.filter((opt) => {
    if (opt.value === "mercadopago") return hasMp;
    if (opt.value === "delivery") return deliveryModes.includes("delivery");
    if (opt.value === "local") return deliveryModes.includes("retiro");
    return true;
  });

  // Si recibimos un orderResult externo (post-MP redirect), mostrar success directo
  const successResult = orderResult || result;
  const trackingUrlFinal = successResult
    ? `${window.location.origin}/pedido/${successResult.token}`
    : "";

  // Sonido al mostrar success post-MP
  useEffect(() => {
    if (orderResult && !soundedRef.current) {
      soundedRef.current = true;
      try { new Audio("/pedido-hecho.mp3").play(); } catch { /* silencioso */ }
      onSuccess();
    }
  }, [orderResult, onSuccess]);

  // Una vez que se inicia el flujo (loading, mpRedirected, success, error),
  // las opciones de pago NO vuelven a mostrarse — salvo cerrando el modal.
  const showPaymentOptions = !loading && !mpRedirected && !successResult && !error && !orderResult;
  const showWaiting = loading && !mpRedirected && !orderResult;
  const showMpRedirect = mpRedirected && !orderResult;
  const showError = error && !loading && !orderResult;
  const showSuccess = successResult && !loading;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button className={styles.close} onClick={onClose}>
          <X size={20} />
        </button>

        {showPaymentOptions && (
          <>
            <div className={styles.payment_header}>
              <CreditCard size={28} />
              <h2 className={styles.title}>¿Cómo querés pagar?</h2>
              <p className={styles.subtitle}>
                Elegí cómo abonás tu pedido de <strong>{formatPrice(total)}</strong>
              </p>
            </div>

            <div className={styles.payment_options}>
              {paymentOptions.map((opt) => {
                const Icon = opt.icon;
                const selected = paymentMethod === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={`${styles.payment_option} ${selected ? styles.payment_option_selected : ""}`}
                    onClick={() => setPaymentMethod(opt.value)}
                  >
                    <span className={`${styles.payment_radio} ${selected ? styles.payment_radio_selected : ""}`}>
                      {selected && <span className={styles.payment_radio_dot} />}
                    </span>
                    <Icon size={24} className={styles.payment_icon} />
                    <div className={styles.payment_info}>
                      <strong className={styles.payment_label}>{opt.label}</strong>
                      <span className={styles.payment_desc}>{opt.description}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <Button
              variant="primary"
              className={styles.payment_submit}
              disabled={!paymentMethod}
              onClick={submit}
            >
              Confirmar pedido
            </Button>
          </>
        )}

        {showWaiting && (
          <div className={styles.loading_state}>
            <Spinner size={40} />
            <h2 className={styles.title}>Esperando confirmación...</h2>
            <p className={styles.subtitle}>
              No cerrés esta ventana mientras procesamos tu pedido
            </p>
          </div>
        )}

        {showMpRedirect && (
          <div className={styles.loading_state}>
            <Spinner size={40} />
            <h2 className={styles.title}>Redirigiendo a Mercado Pago...</h2>
            <p className={styles.subtitle}>
              Estás siendo redirigido a la pantalla de pago. Completá el pago y volverás automáticamente.
            </p>
          </div>
        )}

        {showError && (
          <>
            <h2 className={styles.title}>Error</h2>
            <p className={styles.error_text}>{error}</p>
            <Button variant="secondary" onClick={onClose}>
              Cerrar
            </Button>
          </>
        )}

        {showSuccess && (
          <div className={styles.confirmation}>
            <CheckCircle size={48} className={styles.check} />
            <h2 className={styles.title}>¡Pedido enviado!</h2>
            <p className={styles.subtitle}>El comercio ya recibió tu pedido</p>

            <div className={styles.tracking_box}>
              <p className={styles.tracking_label}>Seguí tu envío acá:</p>
              <a
                href={trackingUrlFinal}
                className={styles.tracking_link}
                target="_blank"
                rel="noopener noreferrer"
              >
                {trackingUrlFinal}
              </a>
            </div>

            <div className={styles.actions}>
              <Link to="/mis-pedidos" className={styles.submit}>
                Mis pedidos
              </Link>
              <Button variant="secondary" onClick={onClose}>
                Cerrar
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderModal;