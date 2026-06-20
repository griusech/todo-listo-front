import { useState, useEffect, useRef } from "react";
import styles from "./Step3MenuPreview.module.css";
import {
  UtensilsCrossed,
  Plus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  DollarSign,
  Tag,
  Image as ImageIcon,
  X,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";
import {
  useMenuPreviewForm,
  createItem,
} from "../../../hooks/useMenuPreviewForm";
import { api } from "../../../api";
import { Button } from "../../ui";
import type { MenuPreview } from "../../../types";

const BADGE_OPTIONS = ["20% OFF", "Promo", "Más vendido", "Oferta", "Nuevo"];

interface Step3Props {
  data: MenuPreview;
  onChange: (data: MenuPreview) => void;
  onNext: () => void;
  onBack: () => void;
}

const Step3MenuPreview = ({ data, onChange, onNext, onBack }: Step3Props) => {
  const {
    items,
    errors,
    formError,
    addItem,
    removeItem,
    updateItem,
    handleSubmit,
  } = useMenuPreviewForm(data, onChange, onNext);

  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [customBadgeOpen, setCustomBadgeOpen] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const handleAddItem = () => {
    addItem();
    /* auto-expand the newly added last item */
    setExpandedId(null);
  };

  /* when items change, expand the newest one */
  const prevLenRef = useRef(items.length);
  useEffect(() => {
    if (items.length > prevLenRef.current) {
      setExpandedId(items[items.length - 1].id);
    }
    prevLenRef.current = items.length;
  }, [items]);

  const handleImageUpload = async (itemId: string, file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      alert("La imagen es muy grande. El tamaño máximo es 10MB.");
      return;
    }
    setUploadingId(itemId);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const dataUrl = reader.result as string;
        const result = await api.uploadImage(dataUrl);
        if (result.url) {
          updateItem(itemId, "image", result.url);
        }
      } catch {
        console.error("Error al subir imagen");
      } finally {
        setUploadingId(null);
      }
    };
    reader.onerror = () => setUploadingId(null);
    reader.readAsDataURL(file);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.header}>
        <div className={styles.header_icon}>
          <UtensilsCrossed size={24} />
        </div>
        <div>
          <h2 className={styles.title}>Productos</h2>
          <p className={styles.subtitle}>
            Agregá todos los productos que quieras. Cada uno puede llevar una
            foto para mostrar a tus clientes.
          </p>
        </div>
      </div>

      {items.length === 0 && (
        <div className={styles.empty_state}>
          <UtensilsCrossed size={36} className={styles.empty_icon} />
          <p>Todavía no cargaste ningún producto.</p>
          <span>
            Agregá al menos 1 producto para que tus clientes puedan ver tu menú.
          </span>
        </div>
      )}

      <div className={styles.items_list}>
        {items.map((item, index) => {
          const isExpanded = expandedId === item.id;
          const hasError = errors[item.id]?.name || errors[item.id]?.price;
          return (
          <div
            key={item.id}
            className={[
              styles.item_card,
              isExpanded ? styles.item_card_expanded : styles.item_card_collapsed,
              hasError ? styles.item_card_error : "",
            ].join(" ")}
          >
            <button
              type="button"
              className={styles.item_header}
              onClick={() => toggleExpand(item.id)}
            >
              <div className={styles.item_header_left}>
                <span className={styles.item_number}>Producto {index + 1}</span>
                {!isExpanded && (
                  <span className={styles.item_summary}>
                    {item.name || <em className={styles.item_placeholder}>Sin nombre</em>}
                    {item.price && <span className={styles.item_summary_price}> · ${item.price}</span>}
                  </span>
                )}
              </div>
              <div className={styles.item_header_right}>
                {hasError && <span className={styles.item_error_dot} />}
                <Button variant="danger" className={styles.remove_btn} onClick={(e) => { e.stopPropagation(); removeItem(item.id); }} aria-label="Eliminar producto">
                  <Trash2 size={15} />
                </Button>
                <ChevronDown
                  size={18}
                  className={[
                    styles.chevron,
                    isExpanded ? styles.chevron_up : "",
                  ].join(" ")}
                />
              </div>
            </button>

            {isExpanded && (
              <div className={styles.item_rows}>
                {/* Name + Price */}
                <div className={styles.item_grid}>
                  <div className={styles.field}>
                    <label className={styles.label} htmlFor={`name-${item.id}`}>
                      <Tag size={13} />
                      Nombre <span className={styles.required}>*</span>
                    </label>
                    <input
                      id={`name-${item.id}`}
                      type="text"
                      className={[
                        styles.input,
                        errors[item.id]?.name ? styles.input_error : "",
                      ].join(" ")}
                      placeholder="Ej: Pizza Mozzarella"
                      value={item.name}
                      onChange={(e) =>
                        updateItem(item.id, "name", e.target.value)
                      }
                    />
                    {errors[item.id]?.name && (
                      <span className={styles.error_msg}>
                        {errors[item.id].name}
                      </span>
                    )}
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label} htmlFor={`price-${item.id}`}>
                      <DollarSign size={13} />
                      Precio <span className={styles.required}>*</span>
                    </label>
                    <div className={styles.price_wrapper}>
                      <span className={styles.price_prefix}>$</span>
                      <input
                        id={`price-${item.id}`}
                        type="text"
                        className={[
                          styles.input,
                          styles.input_price,
                          errors[item.id]?.price ? styles.input_error : "",
                        ].join(" ")}
                        placeholder="2500"
                        value={item.price}
                        onChange={(e) =>
                          updateItem(item.id, "price", e.target.value)
                        }
                      />
                    </div>
                    {errors[item.id]?.price && (
                      <span className={styles.error_msg}>
                        {errors[item.id].price}
                      </span>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div className={styles.field}>
                  <label className={styles.label} htmlFor={`desc-${item.id}`}>
                    Descripción (opcional)
                  </label>
                  <input
                    id={`desc-${item.id}`}
                    type="text"
                    className={styles.input}
                    placeholder="Ej: Con tomate, mozzarella y orégano. Tamaño familiar."
                    value={item.description}
                    onChange={(e) =>
                      updateItem(item.id, "description", e.target.value)
                    }
                  />
                </div>

                {/* Image upload */}
                <div className={styles.field}>
                  <label className={styles.label}>
                    <ImageIcon size={13} />
                    Foto del producto (opcional)
                  </label>
                  <div className={styles.image_upload_row}>
                    {item.image ? (
                      <div className={styles.image_preview}>
                        <img src={item.image} alt={item.name || "Producto"} />
                        <button
                          type="button"
                          className={styles.image_remove}
                          onClick={() => updateItem(item.id, "image", "")}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <label className={styles.image_upload_btn}>
                        {uploadingId === item.id ? (
                          <LoaderCircle size={18} className={styles.spinner} />
                        ) : (
                          <>
                            <ImageIcon size={18} />
                            Subir foto
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className={styles.image_input_hidden}
                          disabled={uploadingId === item.id}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleImageUpload(item.id, file);
                            e.target.value = "";
                          }}
                        />
                      </label>
                    )}
                  </div>
                </div>

                {/* Featured toggle */}
                <div className={styles.field}>
                  <label className={styles.featured_toggle_label}>
                    <input
                      type="checkbox"
                      className={styles.featured_checkbox}
                      checked={!!item.featured}
                      onChange={(e) =>
                        updateItem(item.id, "featured", e.target.checked)
                      }
                    />
                    <span className={styles.featured_toggle_control} />
                    <span className={styles.featured_toggle_text}>
                      Producto destacado
                    </span>
                    <span className={styles.featured_toggle_hint}>
                      Aparecerá en "Platos recomendados"
                    </span>
                  </label>
                </div>

                {item.featured && (
                  <div className={styles.featured_fields}>
                    <div className={styles.item_grid}>
                      <div className={styles.field}>
                        <label className={styles.label} htmlFor={`orig-${item.id}`}>
                          Precio anterior (opcional)
                        </label>
                        <div className={styles.price_wrapper}>
                          <span className={styles.price_prefix}>$</span>
                          <input
                            id={`orig-${item.id}`}
                            type="text"
                            className={`${styles.input} ${styles.input_price}`}
                            placeholder="3000"
                            value={item.originalPrice || ""}
                            onChange={(e) =>
                              updateItem(item.id, "originalPrice", e.target.value)
                            }
                          />
                        </div>
                      </div>

                      <div className={styles.field}>
                        <label className={styles.label}>
                          Etiqueta promocional
                        </label>
                        <div className={styles.badge_pills}>
                          {BADGE_OPTIONS.map((option) => (
                            <button
                              key={option}
                              type="button"
                              className={`${styles.badge_pill} ${item.badge === option ? styles.badge_pill_active : ""}`}
                              onClick={() => {
                                setCustomBadgeOpen((prev) => {
                                  const next = { ...prev };
                                  delete next[item.id];
                                  return next;
                                });
                                updateItem(
                                  item.id,
                                  "badge",
                                  item.badge === option ? "" : option,
                                );
                              }}
                            >
                              {option}
                            </button>
                          ))}

                          {(customBadgeOpen[item.id] ||
                            (item.badge &&
                              !BADGE_OPTIONS.includes(item.badge))) ? (
                            <div className={styles.badge_custom_input_wrapper}>
                              <input
                                type="text"
                                className={styles.badge_custom_input}
                                placeholder="Escribí tu etiqueta..."
                                value={item.badge || ""}
                                onChange={(e) =>
                                  updateItem(
                                    item.id,
                                    "badge",
                                    e.target.value,
                                  )
                                }
                                autoFocus
                              />
                              {item.badge && (
                                <button
                                  type="button"
                                  className={styles.badge_custom_clear}
                                  onClick={() =>
                                    updateItem(item.id, "badge", "")
                                  }
                                  aria-label="Limpiar"
                                >
                                  <X size={14} />
                                </button>
                              )}
                            </div>
                          ) : (
                            <button
                              type="button"
                              className={`${styles.badge_pill} ${styles.badge_pill_custom}`}
                              onClick={() => {
                                setCustomBadgeOpen((prev) => ({
                                  ...prev,
                                  [item.id]: true,
                                }));
                                updateItem(item.id, "badge", "");
                              }}
                            >
                              + Otra...
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          );
        })}
      </div>

      <Button variant="secondary" className={styles.add_btn} onClick={addItem}>
        <Plus size={18} />
        Agregar producto
      </Button>

      {items.length > 0 && (
        <div className={styles.preview_hint}>
          <span>Así verán tus productos los clientes en el directorio.</span>
        </div>
      )}

      {formError && (
        <div className={styles.error_banner}>
          <AlertCircle size={18} />
          <span>{formError}</span>
        </div>
      )}

      <div className={styles.footer}>
        <Button variant="secondary" onClick={onBack}>
          <ArrowLeft size={16} />
          Volver
        </Button>
        <div className={styles.footer_right}>
          <Button variant="primary" type="submit">
            Continuar
            <ArrowRight size={18} />
          </Button>
        </div>
      </div>
    </form>
  );
};

export default Step3MenuPreview;
