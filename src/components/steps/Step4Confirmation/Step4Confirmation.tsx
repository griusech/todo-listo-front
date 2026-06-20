import styles from "./Step4Confirmation.module.css";
import {
  CheckCircle,
  Edit2,
  ArrowLeft,
  Send,
} from "lucide-react";
import { CATEGORIES } from "../../../constants";
import { Button } from "../../ui";
import { useConfirmationSubmit } from "../../../hooks/useConfirmationSubmit";
import { useNavigate } from "react-router-dom";
import type { OnboardingData, StepId } from "../../../types";

interface Step4Props {
  data: OnboardingData;
  token: string | null;
  onEdit: (stepId: StepId) => void;
  onComplete: () => void;
  onBack?: () => void;
  editBusinessId?: string | null;
  isAuth?: boolean;
}

const getCategoryLabel = (value: string): string =>
  CATEGORIES.find((c) => c.value === value)?.label ?? value;

const JOINER = new Intl.ListFormat('es', { style: 'long', type: 'conjunction' });

const Step4Confirmation = ({
  data,
  token,
  onEdit,
  onComplete,
  onBack,
  editBusinessId,
  isAuth,
}: Step4Props) => {
  const navigate = useNavigate();
  const {
    submitting,
    done,
    doneBusinessId,
    doneSlug,
    error,
    isEdit,
    handleSubmit,
  } = useConfirmationSubmit(token, onComplete, editBusinessId, isAuth);

  // ownerName puede venir vacío (flujo con token); lo armamos desde accountSetup
  const displayOwnerName = data.businessInfo.ownerName?.trim() ||
    [data.accountSetup.name, data.accountSetup.surname].filter(Boolean).join(' ');

  if (done) {
    return (
      <div className={styles.done_wrapper}>
        <div className={styles.done_icon}>
          <CheckCircle size={48} />
        </div>
        <h2 className={styles.done_title}>
          {isEdit ? "¡Datos actualizados!" : "¡Comercio registrado!"}
        </h2>
        <p className={styles.done_text}>
          {isEdit
            ? "Tus datos se actualizaron correctamente."
            : "Tu comercio ya está en el directorio de Todo Listo. Los vecinos te van a encontrar."}
        </p>
        {!isEdit && (
          <p className={styles.done_hint}>
            Si cargaste productos destacados, los clientes pueden pedir directo
            desde tu página. Sino, te contactarán por WhatsApp.
          </p>
        )}
        <Button variant="primary" onClick={() => {
          const targetSlug = doneSlug || editBusinessId;
          if (targetSlug) {
            navigate(`/gestionar/${targetSlug}`, { replace: true });
          } else {
            onComplete();
          }
        }}>
          Ir a gestionar
        </Button>
      </div>
    );
  }

  return (
    <form
      className={styles.form}
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit(data);
      }}
    >
      <div className={styles.header}>
        <div className={styles.success_icon}>
          <CheckCircle size={32} />
        </div>
        <h2 className={styles.title}>
          {isEdit ? "Confirmar cambios" : "Casi listo!"}
        </h2>
        <p className={styles.subtitle}>
          {isEdit
            ? "Revisá los cambios antes de guardarlos."
            : "Revisá que todos tus datos sean correctos antes de publicar tu comercio."}
        </p>
      </div>

      <div className={styles.sections}>
        <div className={styles.section}>
          <div className={styles.section_header}>
            <h3 className={styles.section_title}>Información del comercio</h3>
            <Button variant="ghost" className={styles.edit_btn} onClick={() => onEdit(1)}>
              <Edit2 size={14} />
              Editar
            </Button>
          </div>
          <div className={styles.info_grid}>
            <div className={styles.info_item}>
              <span className={styles.info_label}>Nombre</span>
              <span className={styles.info_value}>
                {data.businessInfo.name}
              </span>
            </div>
            {data.businessInfo.image && (
              <div className={styles.info_item_full}>
                <span className={styles.info_label}>Logo del negocio</span>
                <img
                  src={data.businessInfo.image}
                  alt={data.businessInfo.name}
                  className={styles.confirm_image}
                />
              </div>
            )}
            <div className={styles.info_item}>
              <span className={styles.info_label}>Responsable</span>
              <span className={styles.info_value}>
                {displayOwnerName || '—'}
              </span>
            </div>
            <div className={styles.info_item}>
              <span className={styles.info_label}>Teléfono</span>
              <span className={styles.info_value}>
                {data.businessInfo.phone}
              </span>
            </div>
            <div className={styles.info_item}>
              <span className={styles.info_label}>Dirección</span>
              <span className={styles.info_value}>
                {data.businessInfo.address}
              </span>
            </div>
            {data.businessInfo.neighborhood && (
              <div className={styles.info_item}>
                <span className={styles.info_label}>Barrio</span>
                <span className={styles.info_value}>
                  {data.businessInfo.neighborhood}
                </span>
              </div>
            )}
            <div className={styles.info_item}>
              <span className={styles.info_label}>Categorías</span>
              <span className={styles.info_value}>
                {JOINER.format(data.businessInfo.categories.map(getCategoryLabel))}
              </span>
            </div>
            {data.businessInfo.description && (
              <div className={styles.info_item_full}>
                <span className={styles.info_label}>Descripción</span>
                <span className={styles.info_value}>
                  {data.businessInfo.description}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles.section_header}>
            <h3 className={styles.section_title}>Configuración de delivery</h3>
            <Button variant="ghost" className={styles.edit_btn} onClick={() => onEdit(2)}>
              <Edit2 size={14} />
              Editar
            </Button>
          </div>
          <div className={styles.info_grid}>
            <div className={styles.info_item}>
              <span className={styles.info_label}>Horario</span>
              <span className={styles.info_value}>
                {data.deliverySettings.openTime} -{" "}
                {data.deliverySettings.closeTime}
              </span>
            </div>
            <div className={styles.info_item}>
              <span className={styles.info_label}>Tiempo estimado</span>
              <span className={styles.info_value}>
                {data.deliverySettings.estimatedTimeMin} -{" "}
                {data.deliverySettings.estimatedTimeMax} min
              </span>
            </div>
            <div className={styles.info_item}>
              <span className={styles.info_label}>Modalidad</span>
              <span className={styles.info_value}>
                {data.deliverySettings.deliveryModes.length === 0
                  ? "No definida"
                  : data.deliverySettings.deliveryModes
                      .map((m) =>
                        m === "delivery"
                          ? "Con cadete propio"
                          : "Retiro / Llamada",
                      )
                      .join(" y ")}
              </span>
            </div>
            {data.deliverySettings.minimumOrder && (
              <div className={styles.info_item}>
                <span className={styles.info_label}>Pedido mínimo</span>
                <span className={styles.info_value}>
                  ${data.deliverySettings.minimumOrder}
                </span>
              </div>
            )}
            <div className={styles.info_item_full}>
              <span className={styles.info_label}>Días de atención</span>
              <span className={styles.info_value}>
                {data.deliverySettings.deliveryDays.join(", ")}
              </span>
            </div>
          </div>
        </div>

        {data.menuPreview.items.length > 0 && (
          <div className={styles.section}>
            <div className={styles.section_header}>
              <h3 className={styles.section_title}>Menú preview</h3>
              <Button variant="ghost" className={styles.edit_btn} onClick={() => onEdit(3)}>
                <Edit2 size={14} />
                Editar
              </Button>
            </div>
            <div className={styles.menu_items}>
              {data.menuPreview.items.map((item, idx) => (
                <div key={item.id} className={styles.menu_item}>
                  <div className={styles.menu_item_row}>
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className={styles.menu_item_img}
                      />
                    )}
                    <div className={styles.menu_item_body}>
                      <div className={styles.menu_item_header}>
                        <strong>
                          {item.name}
                          {item.featured && (
                            <span className={styles.menu_item_badge}>★ Destacado</span>
                          )}
                        </strong>
                        <div className={styles.menu_item_prices}>
                          {item.originalPrice && (
                            <span className={styles.menu_item_original}>
                              ${item.originalPrice}
                            </span>
                          )}
                          <span className={styles.menu_item_price}>
                            ${item.price}
                          </span>
                        </div>
                      </div>
                      {item.description && (
                        <p className={styles.menu_item_desc}>
                          {item.description}
                        </p>
                      )}
                      {item.badge && (
                        <span className={styles.menu_item_promo}>{item.badge}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {isEdit && (
        <div className={styles.disclaimer}>
          <p>Actualizás los datos públicas de tu comercio en el directorio.</p>
        </div>
      )}

      {!isEdit && (
        <div className={styles.disclaimer}>
          <p>
            Al registrar tu comercio aceptás los{" "}
            <a href="#">términos de servicio</a> de Todo Listo. Tu información
            será pública en el directorio local.
          </p>
        </div>
      )}

      {error && <div className={styles.error_banner}>{error}</div>}

      <div className={styles.footer}>
        <Button variant="secondary" onClick={onBack || onComplete}>
          <ArrowLeft size={16} />
          {isEdit ? "Descartar" : "Volver"}
        </Button>
        <Button variant="primary" type="submit" loading={submitting}>
          <Send size={16} /> {isEdit ? "Guardar cambios" : "Publicar mi comercio"}
        </Button>
      </div>
    </form>
  );
};

export default Step4Confirmation;
