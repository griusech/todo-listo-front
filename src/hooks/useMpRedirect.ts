import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { confirmMpPayment } from "../api";

export type MpStatus =
  | { type: "success"; message: string }
  | { type: "error"; message: string }
  | { type: "pending"; message: string };

/**
 * Detecta redirect de Mercado Pago (?mp=, ?pending=) al montar el componente,
 * confirma el pago si corresponde, limpia los params de la URL y devuelve
 * el estado para mostrar un banner de resultado.
 *
 * @param onSuccess — callback opcional que se dispara cuando el pago se confirma (ej: refresh())
 */
export function useMpRedirect(onSuccess?: () => void): MpStatus | null {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mpStatus, setMpStatus] = useState<MpStatus | null>(null);

  useEffect(() => {
    const mp = searchParams.get("mp");
    const pendingId = searchParams.get("pending");
    const prefId = searchParams.get("preference_id");

    if (!mp || !pendingId) return;

    if (mp === "exito") {
      setMpStatus({ type: "pending", message: "Verificando tu pago..." });

      confirmMpPayment(pendingId, prefId || undefined)
        .then((result) => {
          if (result.status === "pagado" || (result.orderId && result.token)) {
            setMpStatus({
              type: "success",
              message: "¡Pago confirmado! Tu pedido ya está en proceso.",
            });
            onSuccess?.();
          } else if (result.status === "pendiente") {
            setMpStatus({
              type: "pending",
              message:
                "Estamos procesando tu pago. Refrescá la página en unos segundos.",
            });
          } else {
            setMpStatus({
              type: "error",
              message: result.error || "El pago no se pudo procesar.",
            });
          }
        })
        .catch(() => {
          setMpStatus({
            type: "error",
            message:
              "Error al verificar el pago. Refrescá la página e intentá de nuevo.",
          });
        });
    } else if (mp === "error") {
      setMpStatus({
        type: "error",
        message: "El pago no se completó. Podés intentar de nuevo.",
      });
    } else if (mp === "pendiente") {
      setMpStatus({
        type: "pending",
        message:
          "Tu pago está pendiente. Refrescá la página para ver el estado actual.",
      });
    }

    // Limpiar params MP de la URL sin recargar
    setSearchParams(
      (prev) => {
        prev.delete("mp");
        prev.delete("pending");
        prev.delete("preference_id");
        return prev;
      },
      { replace: true },
    );
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return mpStatus;
}
