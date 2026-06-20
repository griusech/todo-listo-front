import { useEffect, useRef } from "react";
import { AlertTriangle } from "lucide-react";
import clsx from "clsx";
import styles from "./ConfirmModal.module.css";

type Variant = "warning" | "danger";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: Variant;
  onConfirm: () => void;
  onCancel: () => void;
}

const VARIANT_ICON_CLASS: Record<Variant, string> = {
  warning: styles.icon_warning,
  danger: styles.icon_danger,
};

const VARIANT_BTN_CLASS: Record<Variant, string> = {
  warning: styles.btn_confirm_warning,
  danger: styles.btn_confirm_danger,
};

export const ConfirmModal = ({
  open,
  title,
  message,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  variant = "warning",
  onConfirm,
  onCancel,
}: ConfirmModalProps) => {
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", handler);
    // Focus el botón de confirmar al abrir
    requestAnimationFrame(() => confirmRef.current?.focus());
    return () => document.removeEventListener("keydown", handler);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className={styles.overlay} onClick={onCancel}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={clsx(styles.icon_wrapper, VARIANT_ICON_CLASS[variant])}>
          <AlertTriangle size={28} />
        </div>

        <h3 className={styles.title}>{title}</h3>
        <p className={styles.message}>{message}</p>

        <div className={styles.actions}>
          <button
            ref={confirmRef}
            className={clsx(styles.btn, VARIANT_BTN_CLASS[variant])}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
          <button
            className={clsx(styles.btn, styles.btn_cancel)}
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
