import { useState } from "react";
import styles from "./Step1BusinessInfo.module.css";
import {
  Store,
  Phone,
  MapPin,
  Tag,
  AlignLeft,
  ArrowLeft,
  ArrowRight,
  Image as ImageIcon,
  X,
  LoaderCircle,
} from "lucide-react";
import { CATEGORIES } from "../../../constants";
import { useBusinessInfoForm } from "../../../hooks/useBusinessInfoForm";
import { Button, Input } from "../../ui";
import { api } from "../../../api";
import type { BusinessInfo } from "../../../types";

interface Step1Props {
  data: BusinessInfo;
  onChange: (data: BusinessInfo) => void;
  onNext: () => void;
  onBack?: () => void;
}

const Step1BusinessInfo = ({ data, onChange, onNext, onBack }: Step1Props) => {
  const { errors, update, toggleCategory, handleSubmit } = useBusinessInfoForm(
    data,
    onChange,
    onNext,
  );
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);

  const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB

  const validateAndUpload = async (file: File, type: "image" | "banner") => {
    if (file.size > MAX_IMAGE_BYTES) {
      alert("La imagen es muy grande. El tamaño máximo es 10MB.");
      return;
    }

    const setUploading = type === "image" ? setUploadingImage : setUploadingBanner;
    const updateField = type === "image" ? "image" : "banner";

    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const dataUrl = e.target?.result as string;
        try {
          const result = await api.uploadImage(dataUrl);
          if (result.url) {
            update(updateField, result.url);
          }
        } finally {
          setUploading(false);
        }
      };
      reader.onerror = () => setUploading(false);
      reader.readAsDataURL(file);
    } catch {
      setUploading(false);
    }
  };

  const handleImageUpload = (file: File) => validateAndUpload(file, "image");
  const handleBannerUpload = (file: File) => validateAndUpload(file, "banner");

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.header}>
        <div className={styles.header_icon}>
          <Store size={24} />
        </div>
        <div>
          <h2 className={styles.title}>Información del comercio</h2>
          <p className={styles.subtitle}>
            Contanos sobre tu negocio para que los vecinos te encuentren
            fácilmente.
          </p>
        </div>
      </div>

      <div className={styles.grid}>
        <Input
          id="name"
          label="Nombre del comercio"
          icon={<Store size={15} />}
          required
          placeholder="Ej: La Pizzería de Don Carlos"
          value={data.name}
          onChange={(e) => update("name", e.target.value)}
          error={errors.name}
        />

        <Input
          id="phone"
          label="Teléfono / WhatsApp"
          icon={<Phone size={15} />}
          required
          type="tel"
          placeholder="Ej: +54 9 2964 123456"
          value={data.phone}
          onChange={(e) => update("phone", e.target.value)}
          error={errors.phone}
          hint="Los clientes te contactarán por WhatsApp a este número."
        />

        <Input
          id="address"
          label="Dirección"
          icon={<MapPin size={15} />}
          required
          placeholder="Ej: Rivadavia 245, Villa Alsina"
          value={data.address}
          onChange={(e) => update("address", e.target.value)}
          error={errors.address}
        />

        <Input
          id="neighborhood"
          label="Barrio / Zona (opcional)"
          icon={<MapPin size={15} />}
          placeholder="Ej: Centro, Barrio Norte"
          value={data.neighborhood}
          onChange={(e) => update("neighborhood", e.target.value)}
        />

      </div>

      <div className={styles.field}>
        <label className={styles.label}>
          <Tag size={15} />
          Categorías <span className={styles.required}>*</span>
        </label>
        <div className={styles.categories}>
          {CATEGORIES.map((cat) => {
            const selected = data.categories.includes(cat.value);
            return (
              <button
                key={cat.value}
                type="button"
                className={[
                  styles.category_btn,
                  selected ? styles.category_selected : "",
                ].join(" ")}
                onClick={() => toggleCategory(cat.value)}
              >
                <span className={styles.category_icon}>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
        {errors.categories && (
          <span className={styles.error_msg}>{errors.categories}</span>
        )}
      </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="description">
              <AlignLeft size={15} />
              Descripción breve (opcional)
            </label>
            <textarea
              id="description"
              className={styles.textarea}
              placeholder="Contales a tus clientes qué hace especial a tu comercio..."
              value={data.description}
              onChange={(e) => update("description", e.target.value)}
              rows={3}
              maxLength={200}
            />
            <span className={styles.char_count}>{data.description.length}/200</span>
          </div>

      <div className={styles.field}>
        <label className={styles.label}>
          <ImageIcon size={15} />
          Logo del negocio (opcional)
        </label>
        <div className={styles.image_upload_row}>
          {data.image ? (
            <div className={styles.image_preview}>
              <img src={data.image} alt={data.name || "Comercio"} />
              <button
                type="button"
                className={styles.image_remove}
                onClick={() => update("image", "")}
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <label className={styles.image_upload_btn}>
              {uploadingImage ? (
                <LoaderCircle size={18} className={styles.spinner} />
              ) : (
                <ImageIcon size={18} />
              )}
              <span>{uploadingImage ? "Subiendo..." : "Subir foto"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className={styles.image_input_hidden}
                disabled={uploadingImage}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageUpload(file);
                  e.target.value = "";
                }}
              />
            </label>
          )}
        </div>
        <span className={styles.hint}>
          Se mostrará como logo en la tarjeta de tu comercio. JPG, PNG, WebP — Máx. 10MB.
        </span>
      </div>

      <div className={styles.field}>
        <label className={styles.label}>
          <ImageIcon size={15} />
          Imagen de portada (opcional)
        </label>
        <div className={styles.image_upload_row}>
          {data.banner ? (
            <div className={styles.image_preview}>
              <img src={data.banner} alt="Portada del comercio" />
              <button
                type="button"
                className={styles.image_remove}
                onClick={() => update("banner", "")}
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <label className={styles.image_upload_btn}>
              {uploadingBanner ? (
                <LoaderCircle size={18} className={styles.spinner} />
              ) : (
                <ImageIcon size={18} />
              )}
              <span>{uploadingBanner ? "Subiendo..." : "Subir portada"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className={styles.image_input_hidden}
                disabled={uploadingBanner}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleBannerUpload(file);
                  e.target.value = "";
                }}
              />
            </label>
          )}
        </div>
        <span className={styles.hint}>
          Se mostrará como fondo en la tarjeta de tu comercio. JPG, PNG, WebP — Máx. 10MB.
        </span>
      </div>

      <div className={styles.footer}>
        {onBack && (
          <Button variant="secondary" onClick={onBack} type="button">
            <ArrowLeft size={16} />
            Volver
          </Button>
        )}
        <Button variant="primary" size="lg" type="submit">
          Continuar
          <ArrowRight size={18} />
        </Button>
      </div>
    </form>
  );
};

export default Step1BusinessInfo;
