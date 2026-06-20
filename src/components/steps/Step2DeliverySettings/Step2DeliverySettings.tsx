import styles from "./Step2DeliverySettings.module.css";
import {
  Bike,
  Clock,
  ArrowLeft,
  ArrowRight,
  Phone,
  CheckSquare,
  Check,
  Landmark,
} from "lucide-react";
import { useState, useEffect } from "react";
import { DELIVERY_DAYS } from "../../../constants";
import { useDeliverySettingsForm } from "../../../hooks/useDeliverySettingsForm";
import { Button, Input } from "../../ui";
import type { DeliverySettings } from "../../../types";

interface Step2Props {
  data: DeliverySettings;
  onChange: (data: DeliverySettings) => void;
  onNext: () => void;
  onBack: () => void;
  editSlug?: string | null;
}

const Step2DeliverySettings = ({
  data,
  onChange,
  onNext,
  onBack,
  editSlug,
}: Step2Props) => {
  const { errors, update, toggleDay, handleSubmit } = useDeliverySettingsForm(
    data,
    onChange,
    onNext,
  );

  const [mpStatus, setMpStatus] = useState<
    "loading" | "linked" | "not-linked" | "error"
  >("loading");
  const [mpUrl, setMpUrl] = useState("");

  useEffect(() => {
    if (!editSlug) {
      setMpStatus("not-linked");
      return;
    }
    fetch(`/api/mp/oauth-url?slug=${editSlug}`, { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        if (data.linked) {
          setMpStatus("linked");
        } else if (data.url) {
          setMpStatus("not-linked");
          setMpUrl(data.url);
        } else {
          setMpStatus("error");
        }
      })
      .catch(() => setMpStatus("error"));
  }, [editSlug]);

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.header}>
        <div className={styles.header_icon}>
          <Bike size={24} />
        </div>
        <div>
          <h2 className={styles.title}>Configuración de delivery</h2>
          <p className={styles.subtitle}>
            Definí cómo y cuándo recibís pedidos para mostrarles a tus clientes.
          </p>
        </div>
      </div>

      <div className={styles.section}>
        <h3 className={styles.section_title}>
          <Clock size={16} />
          Horario de atención
        </h3>
        <div className={styles.time_grid}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="openTime">
              Abre a las
            </label>
            <input
              id="openTime"
              type="time"
              className={[
                styles.input,
                errors.openTime ? styles.input_error : "",
              ].join(" ")}
              value={data.openTime}
              onChange={(e) => update("openTime", e.target.value)}
            />
            {errors.openTime && (
              <span className={styles.error_msg}>{errors.openTime}</span>
            )}
          </div>
          <div className={styles.time_separator}>—</div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="closeTime">
              Cierra a las
            </label>
            <input
              id="closeTime"
              type="time"
              className={[
                styles.input,
                errors.closeTime ? styles.input_error : "",
              ].join(" ")}
              value={data.closeTime}
              onChange={(e) => update("closeTime", e.target.value)}
            />
            {errors.closeTime && (
              <span className={styles.error_msg}>{errors.closeTime}</span>
            )}
          </div>
        </div>
      </div>

      <div className={styles.section}>
        <h3 className={styles.section_title}>
          <CheckSquare size={16} />
          Días de atención
        </h3>
        <div className={styles.days_grid}>
          {DELIVERY_DAYS.map((day) => (
            <button
              key={day.value}
              type="button"
              className={[
                styles.day_btn,
                data.deliveryDays.includes(day.value)
                  ? styles.day_selected
                  : "",
              ].join(" ")}
              onClick={() => toggleDay(day.value)}
            >
              {day.label}
            </button>
          ))}
        </div>
        {errors.deliveryDays && (
          <span className={styles.error_msg}>{errors.deliveryDays}</span>
        )}
      </div>

      <div className={styles.section}>
        <h3 className={styles.section_title}>
          <Clock size={16} />
          Tiempo estimado de entrega
        </h3>
        <div className={styles.time_range}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="estMin">
              Mínimo (minutos)
            </label>
            <input
              id="estMin"
              type="number"
              min={5}
              max={120}
              step={5}
              className={styles.input}
              value={data.estimatedTimeMin}
              onChange={(e) =>
                update("estimatedTimeMin", Number(e.target.value))
              }
            />
          </div>
          <div className={styles.time_separator}>a</div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="estMax">
              Máximo (minutos)
            </label>
            <input
              id="estMax"
              type="number"
              min={5}
              max={120}
              step={5}
              className={styles.input}
              value={data.estimatedTimeMax}
              onChange={(e) =>
                update("estimatedTimeMax", Number(e.target.value))
              }
            />
          </div>
        </div>
        <span className={styles.hint}>Ejemplo: entre 30 y 45 minutos.</span>
      </div>

      <div className={styles.section}>
        <h3 className={styles.section_title}>
          <Bike size={16} />
          Modalidad de pedidos
        </h3>
        <p className={styles.section_desc}>
          ¿Cómo recibís y entregás los pedidos?
        </p>
        <div className={styles.option_cards}>
          <button
            type="button"
            className={[
              styles.option_card,
              data.deliveryModes.includes("delivery")
                ? styles.option_selected
                : "",
            ].join(" ")}
            onClick={() => {
              const modes = data.deliveryModes.includes("delivery")
                ? data.deliveryModes.filter((m) => m !== "delivery")
                : [...data.deliveryModes, "delivery"];
              update("deliveryModes", modes);
            }}
          >
            <span
              className={[
                styles.option_check,
                data.deliveryModes.includes("delivery")
                  ? styles.option_checked
                  : "",
              ].join(" ")}
            >
              {data.deliveryModes.includes("delivery") && <Check size={16} />}
            </span>
            <Bike size={28} className={styles.option_icon} />
            <div>
              <strong>Tengo cadete propio</strong>
              <span>Yo me encargo del delivery al domicilio del cliente.</span>
            </div>
          </button>

          <button
            type="button"
            className={[
              styles.option_card,
              data.deliveryModes.includes("retiro")
                ? styles.option_selected
                : "",
            ].join(" ")}
            onClick={() => {
              const modes = data.deliveryModes.includes("retiro")
                ? data.deliveryModes.filter((m) => m !== "retiro")
                : [...data.deliveryModes, "retiro"];
              update("deliveryModes", modes);
            }}
          >
            <span
              className={[
                styles.option_check,
                data.deliveryModes.includes("retiro")
                  ? styles.option_checked
                  : "",
              ].join(" ")}
            >
              {data.deliveryModes.includes("retiro") && <Check size={16} />}
            </span>
            <Phone size={28} className={styles.option_icon} />
            <div>
              <strong>El cliente lo retira</strong>
              <span>
                Los clientes piden y retiran en el local.
              </span>
            </div>
          </button>
        </div>
        {errors.deliveryModes && (
          <span className={styles.error_msg}>{errors.deliveryModes}</span>
        )}
      </div>

      {/* Mercado Pago — solo visible en edición */}
      {editSlug && (
        <div className={styles.section}>
          <h3 className={styles.section_title}>
            <Landmark size={16} />
            Cobro con Mercado Pago
          </h3>
          <p className={styles.section_desc}>
            Vincular tu cuenta de Mercado Pago para que tus clientes puedan
            pagar con transferencia o tarjeta desde la app.
          </p>
          <div className={styles.mp_box}>
            {mpStatus === "loading" && (
              <span className={styles.mp_loading}>Verificando estado...</span>
            )}
            {mpStatus === "linked" && (
              <div className={styles.mp_linked}>
                <span className={styles.mp_check}>✅</span>
                <span className={styles.mp_linked_text}>
                  Cuenta de Mercado Pago vinculada
                </span>
              </div>
            )}
            {mpStatus === "not-linked" && (
              <a
                href={mpUrl}
                className={styles.mp_btn}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Landmark size={18} />
                Vincular cuenta de Mercado Pago
              </a>
            )}
            {mpStatus === "error" && (
              <span className={styles.mp_error}>
                No se pudo verificar el estado de Mercado Pago.
              </span>
            )}
          </div>
        </div>
      )}


      <div className={styles.section}>
        <h3 className={styles.section_title}>Pedido mínimo (opcional)</h3>
        <div className={`${styles.field} ${styles.field_small}`}>
          <label className={styles.label} htmlFor="minOrder">
            Monto mínimo en $
          </label>
          <input
            id="minOrder"
            type="text"
            className={styles.input}
            placeholder="Ej: 1500"
            value={data.minimumOrder}
            onChange={(e) => update("minimumOrder", e.target.value)}
          />
        </div>
      </div>

      <div className={styles.footer}>
        <Button variant="secondary" onClick={onBack}>
          <ArrowLeft size={16} />
          Volver
        </Button>
        <Button variant="primary" type="submit">
          Continuar
          <ArrowRight size={18} />
        </Button>
      </div>
    </form>
  );
};

export default Step2DeliverySettings;
