import { useState } from "react";
import { placeOrder, initMpPayment, confirmMpPayment } from "../api";

interface PlaceOrderResult {
  loading: boolean;
  error: string;
  result: { orderId: string; token: string } | null;
  trackingUrl: string;
  paymentMethod: string;
  setPaymentMethod: (method: string) => void;
  submit: () => void;
  mpRedirected: boolean;
  confirmResult: { status: string; orderId?: string; token?: string } | null;
  confirmPayment: (pendingId: string, preferenceId?: string) => Promise<void>;
}

export function usePlaceOrder(
  businessSlug: string,
  items: string,
  total: string,
  cartToken: number,
  onSuccess: () => void,
): PlaceOrderResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    orderId: string;
    token: string;
  } | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>("");
  const [mpRedirected, setMpRedirected] = useState(false);
  const [confirmResult, setConfirmResult] = useState<{ status: string; orderId?: string; token?: string } | null>(null);

  const trackingUrl = result
    ? `${window.location.origin}/pedido/${result.token}`
    : "";

  const confirmPayment = async (pendingId: string, preferenceId?: string) => {
    const conf = await confirmMpPayment(pendingId, preferenceId);
    setConfirmResult(conf);
    if (conf.orderId && conf.token) {
      setResult({ orderId: conf.orderId, token: conf.token });
      onSuccess();
    }
  };

  const submit = async () => {
    setLoading(true);
    setError("");

    try {
      // Si es pago con MP, flujo nuevo: no se crea la orden hasta confirmar pago
      if (paymentMethod === "mercadopago") {
        try {
          const mpData = await initMpPayment(
            businessSlug,
            items,
            total,
            // TODO: cambiar a Math.round(Number(total) * 0.1) cuando la cuenta de prueba tenga configurado split payments
            0,
          );

          if (mpData.init_point) {
            setMpRedirected(true);
            // Redirigir la misma pestaña a MP
            window.location.href = mpData.init_point;
            return;
          }

          if (mpData.error) {
            setError(mpData.error);
            setLoading(false);
            return;
          }
        } catch {
          setError("Error al conectar con Mercado Pago. Intentá de nuevo.");
          setLoading(false);
          return;
        }
      }

      // Flujo legacy para delivery/local (crea la orden inmediatamente)
      const data = await placeOrder(businessSlug, items, total, cartToken, paymentMethod);

      if (data.error) {
        setError(data.error);
        setLoading(false);
        return;
      }

      // Sonido al confirmar el pedido
      try {
        new Audio("/pedido-hecho.mp3").play();
      } catch {
        // Silencioso si el browser requiere interacción previa
      }

      setResult({ orderId: data.orderId, token: data.token });
      onSuccess();
    } catch {
      setError("Error de conexión. Intentá de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, result, trackingUrl, paymentMethod, setPaymentMethod, submit, mpRedirected, confirmResult, confirmPayment } as const;
}