import { useState, useEffect, useRef } from "react";
import { Lock, Check, X, ArrowLeft } from "lucide-react";
import { Input, Button } from "../../../components/ui";
import {
  businessChangePasswordCode,
  businessChangePassword,
} from "../../../api";
import styles from "./PasswordChangeModal.module.css";

const CODE_STEPS = {
  IDLE: "idle",
  SENT: "sent",
  DONE: "done",
} as const;

type CodeStep = (typeof CODE_STEPS)[keyof typeof CODE_STEPS];

interface Props {
  open: boolean;
  email: string;
  onClose: () => void;
}

export const PasswordChangeModal = ({ open, email, onClose }: Props) => {
  const [codeStep, setCodeStep] = useState<CodeStep>(CODE_STEPS.IDLE);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [codeSending, setCodeSending] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const codeInputRef = useRef<HTMLInputElement>(null);

  // Reset al abrir
  useEffect(() => {
    if (open) {
      setCodeStep(CODE_STEPS.IDLE);
      setCode("");
      setNewPassword("");
      setError("");
      setCodeSending(false);
      setSaving(false);
    }
  }, [open]);

  // Esc para cerrar
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  // Focus en código cuando aparece
  useEffect(() => {
    if (codeStep === CODE_STEPS.SENT) {
      requestAnimationFrame(() => codeInputRef.current?.focus());
    }
  }, [codeStep]);

  const handleSendCode = async () => {
    setError("");
    setCodeSending(true);
    try {
      const data = await businessChangePasswordCode();
      if (data.error) {
        setError(data.error);
        return;
      }
      setCodeStep(CODE_STEPS.SENT);
    } catch {
      setError("Error al enviar el código");
    } finally {
      setCodeSending(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!code.trim()) {
      setError("Ingresá el código");
      return;
    }
    if (
      !newPassword ||
      newPassword.length < 8 ||
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword) ||
      !/\d/.test(newPassword)
    ) {
      setError(
        "La contraseña debe tener al menos 8 caracteres, mayúscula, minúscula y número"
      );
      return;
    }

    setSaving(true);
    try {
      const data = await businessChangePassword(code.trim(), newPassword);
      if (data.error) {
        setError(data.error);
        return;
      }
      setCodeStep(CODE_STEPS.DONE);
    } catch {
      setError("Error al cambiar la contraseña");
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          {codeStep === CODE_STEPS.SENT && (
            <button
              className={styles.back_btn}
              onClick={() => setCodeStep(CODE_STEPS.IDLE)}
              aria-label="Volver"
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <button className={styles.close_btn} onClick={onClose} aria-label="Cerrar">
            <X size={20} />
          </button>
        </div>

        {/* IDLE: enviar código */}
        {codeStep === CODE_STEPS.IDLE && (
          <div className={styles.body}>
            <div className={styles.icon_wrap}>
              <Lock size={28} />
            </div>
            <h3 className={styles.title}>Cambiar contraseña</h3>
            <p className={styles.desc}>
              Te vamos a enviar un código a <strong>{email}</strong> para autorizar el cambio.
            </p>
            {error && <p className={styles.error}>{error}</p>}
            <Button
              variant="primary"
              size="lg"
              onClick={handleSendCode}
              loading={codeSending}
              loadingText="Enviando..."
              style={{ width: "100%" }}
            >
              <Lock size={16} />
              Enviar código
            </Button>
          </div>
        )}

        {/* SENT: código + nueva contraseña */}
        {codeStep === CODE_STEPS.SENT && (
          <form onSubmit={handleChangePassword} className={styles.body}>
            <h3 className={styles.title}>Verificá tu identidad</h3>
            <p className={styles.desc}>
              Ingresá el código que enviamos a <strong>{email}</strong>
            </p>

            <Input
              ref={codeInputRef}
              label="Código de verificación"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="000000"
              maxLength={6}
              required
            />

            <Input
              label="Nueva contraseña"
              icon={<Lock size={18} />}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mín. 8 caracteres, mayúscula, minúscula, número"
              type="password"
              required
            />

            {error && <p className={styles.error}>{error}</p>}

            <div className={styles.sent_actions}>
              <Button
                variant="primary"
                size="lg"
                type="submit"
                loading={saving}
                loadingText="Cambiando..."
                style={{ width: "100%" }}
              >
                <Check size={18} />
                Cambiar contraseña
              </Button>
              <button
                type="button"
                className={styles.resend_link}
                onClick={handleSendCode}
                disabled={codeSending}
              >
                Reenviar código
              </button>
            </div>
          </form>
        )}

        {/* DONE: éxito */}
        {codeStep === CODE_STEPS.DONE && (
          <div className={styles.body}>
            <div className={styles.success_icon_wrap}>
              <Check size={32} />
            </div>
            <h3 className={styles.title}>Contraseña actualizada</h3>
            <p className={styles.desc}>Tu nueva clave ya está activa</p>
            <Button
              variant="primary"
              size="lg"
              onClick={onClose}
              style={{ width: "100%" }}
            >
              Listo
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
