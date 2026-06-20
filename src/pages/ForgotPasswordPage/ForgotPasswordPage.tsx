import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Mail, KeyRound, Lock, CheckCircle } from "lucide-react";
import {
  forgotPassword,
  verifyResetCode,
  resetPassword,
  businessForgotPassword,
  businessVerifyResetCode,
  businessResetPassword,
} from "../../api";
import { Button, Input } from "../../components/ui";
import styles from "./ForgotPasswordPage.module.css";

type Step = "email" | "code" | "password" | "done";

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isBusiness = searchParams.get("type") === "business";

  const [step, setStep] = useState<Step>("email");

  // Paso 1: email
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);

  // Paso 2: código
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);

  // Paso 3: nueva contraseña
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetting, setResetting] = useState(false);

  // Error general
  const [error, setError] = useState("");

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Ingresá tu email");
      return;
    }

    setSending(true);
    try {
      const data = isBusiness
        ? await businessForgotPassword(email.trim())
        : await forgotPassword(email.trim());
      if (data.error) {
        setError(data.error);
        return;
      }
      setStep("code");
    } catch {
      setError("Error de conexión. Intentá de nuevo.");
    } finally {
      setSending(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!code.trim() || code.trim().length < 6) {
      setError("Ingresá el código de 6 dígitos");
      return;
    }

    setVerifying(true);
    try {
      const data = isBusiness
        ? await businessVerifyResetCode(email.trim(), code.trim())
        : await verifyResetCode(email.trim(), code.trim());
      if (data.error) {
        setError(data.error);
        return;
      }
      setResetToken(data.resetToken);
      setStep("password");
    } catch {
      setError("Error de conexión. Intentá de nuevo.");
    } finally {
      setVerifying(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!password) {
      setError("Ingresá una nueva contraseña");
      return;
    }

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/\d/.test(password)
    ) {
      setError(
        "La contraseña debe tener al menos 8 caracteres, incluir mayúscula, minúscula y un número",
      );
      return;
    }

    if (!resetToken) {
      setError("Error de sesión. Empezá de nuevo.");
      return;
    }

    setResetting(true);
    try {
      const data = isBusiness
        ? await businessResetPassword(resetToken, password)
        : await resetPassword(resetToken, password);
      if (data.error) {
        setError(data.error);
        return;
      }
      setStep("done");
    } catch {
      setError("Error de conexión. Intentá de nuevo.");
    } finally {
      setResetting(false);
    }
  };

  if (step === "done") {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.success_box}>
            <CheckCircle size={48} className={styles.success_icon} />
            <h3>Contraseña actualizada</h3>
            <p>Tu contraseña se restableció correctamente.</p>
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate(isBusiness ? "/gestionar" : "/iniciar-sesion")}
            >
              {isBusiness ? "Ir a gestionar" : "Ir a iniciar sesión"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Recuperar contraseña</h1>

        {/* Indicador de paso */}
        <div className={styles.steps}>
          <div className={`${styles.step_dot} ${step !== "email" ? styles.step_done : styles.step_active}`}>
            <Mail size={14} />
          </div>
          <div className={`${styles.step_line} ${step === "code" || step === "password" ? styles.step_line_active : ""}`} />
          <div className={`${styles.step_dot} ${step === "code" ? styles.step_active : step !== "email" ? styles.step_done : ""}`}>
            <KeyRound size={14} />
          </div>
          <div className={`${styles.step_line} ${step === "password" ? styles.step_line_active : ""}`} />
          <div className={`${styles.step_dot} ${step === "password" ? styles.step_active : ""}`}>
            <Lock size={14} />
          </div>
        </div>

        {step === "email" && (
          <>
            <p className={styles.subtitle}>
              Ingresá tu email y te enviaremos un código de 6 dígitos
            </p>

            <form onSubmit={handleSendCode} className={styles.form}>
              <Input
                label="Email"
                icon={<Mail size={18} />}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@email.com"
                required
              />

              {error && <p className={styles.error}>{error}</p>}

              <Button variant="primary" size="lg" type="submit" loading={sending} loadingText="Enviando...">
                <Mail size={18} />
                Enviar código
              </Button>
            </form>
          </>
        )}

        {step === "code" && (
          <>
            <p className={styles.subtitle}>
              Ingresá el código de 6 dígitos que enviamos a <strong>{email}</strong>
            </p>

            <form onSubmit={handleVerifyCode} className={styles.form}>
              <Input
                label="Código de recuperación"
                icon={<KeyRound size={18} />}
                type="text"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                  setError("");
                }}
                placeholder="123456"
                inputMode="numeric"
                maxLength={6}
                required
              />

              {error && <p className={styles.error}>{error}</p>}

              <Button variant="primary" size="lg" type="submit" loading={verifying} loadingText="Verificando...">
                <KeyRound size={18} />
                Verificar código
              </Button>

              <button
                type="button"
                className={styles.link_button}
                onClick={() => setStep("email")}
              >
                Cambiar email
              </button>
            </form>
          </>
        )}

        {step === "password" && (
          <>
            <p className={styles.subtitle}>
              Ingresá tu nueva contraseña
            </p>

            <form onSubmit={handleResetPassword} className={styles.form}>
              <Input
                label="Nueva contraseña"
                icon={<Lock size={18} />}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 8 caracteres"
                autoComplete="new-password"
                required
              />

              <Input
                label="Repetir contraseña"
                icon={<Lock size={18} />}
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repetí la contraseña"
                autoComplete="new-password"
                required
              />

              {error && <p className={styles.error}>{error}</p>}

              <Button variant="primary" size="lg" type="submit" loading={resetting} loadingText="Actualizando...">
                <Lock size={18} />
                Restablecer contraseña
              </Button>
            </form>
          </>
        )}

        <div className={styles.links}>
          <Link to={isBusiness ? "/gestionar" : "/iniciar-sesion"} className={styles.link}>
            Volver a iniciar sesión
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
