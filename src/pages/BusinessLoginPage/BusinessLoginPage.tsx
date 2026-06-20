import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Key, LogIn, LogOut, Store } from "lucide-react";
import { Button, Input, Spinner } from "../../components/ui";
import styles from "./BusinessLoginPage.module.css";

type Step = "idle" | "otp" | "loading";

const BusinessLoginPage = () => {
  const navigate = useNavigate();

  const [checkingSession, setCheckingSession] = useState(true);
  const [sessionFound, setSessionFound] = useState(false);
  const [sessionSlug, setSessionSlug] = useState<string | null>(null);
  const [sessionLoggingOut, setSessionLoggingOut] = useState(false);

  const [step, setStep] = useState<Step>("idle");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [ownerId, setOwnerId] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [error, setError] = useState("");

  /* ── Verificar si ya hay sesión de comercio activa ── */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/business/auth/verify", {
          method: "POST",
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          if (!cancelled && data.hasBusiness && data.slug) {
            setSessionFound(true);
            setSessionSlug(data.slug);
            setCheckingSession(false);
            return;
          }
        }
      } catch {
        // Sin sesión — mostrar login normal
      }
      if (!cancelled) setCheckingSession(false);
    })();
    return () => { cancelled = true; };
  }, []);

  /* ── Si hay sesión, redirigir al hub apenas se confirma ── */
  useEffect(() => {
    if (sessionFound && sessionSlug) {
      navigate(`/gestionar/${sessionSlug}`, { replace: true });
    }
  }, [sessionFound, sessionSlug, navigate]);

  const handleLogout = async () => {
    setSessionLoggingOut(true);
    try {
      await fetch("/api/business/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // Si falla la llamada, igual limpiamos
    }
    setSessionFound(false);
    setSessionSlug(null);
    setCheckingSession(false);
    setSessionLoggingOut(false);
  };

  /* ── Pantalla de verificación de sesión ── */
  if (checkingSession || sessionLoggingOut) {
    return (
      <div className={styles.container}>
        <div className={styles.card} style={{ textAlign: "center", padding: "3rem 2rem" }}>
          {sessionLoggingOut ? (
            <>
              <Spinner />
              <p style={{ marginTop: "1rem", color: "var(--color-neutral-500)" }}>
                Cerrando sesión...
              </p>
            </>
          ) : (
            <>
              <Spinner />
              <p style={{ marginTop: "1rem", color: "var(--color-neutral-500)" }}>
                Verificando acceso...
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  /* ── Si hay sesión válida, mostrar opciones antes del redirect ── */
  if (sessionFound && sessionSlug) {
    return (
      <div className={styles.container}>
        <div className={styles.card} style={{ textAlign: "center" }}>
          <div className={styles.header}>
            <Store size={40} style={{ color: "var(--color-primary)", marginBottom: "1rem" }} />
            <h1 className={styles.title}>Sesión iniciada</h1>
            <p className={styles.subtitle}>
              Ya tenés una sesión activa. ¿Qué querés hacer?
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <Button
              variant="primary"
              className={styles.btn}
              onClick={() => navigate(`/gestionar/${sessionSlug}`)}
            >
              <Store size={18} />
              Ir al panel de gestión
            </Button>

            <Button
              variant="secondary"
              className={styles.btn}
              onClick={handleLogout}
            >
              <LogOut size={18} />
              Cerrar sesión
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Completá email y contraseña");
      return;
    }

    setStep("loading");
    try {
      const res = await fetch("/api/business/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: email.trim(), password }),
      });

      if (res.status === 429) {
        const data = await res.json();
        setError(data.error || "Demasiados intentos");
        setStep("idle");
        return;
      }

      if (!res.ok) {
        setError("Credenciales inválidas");
        setStep("idle");
        return;
      }

      const data = await res.json();
      setOwnerId(data.ownerId);
      setMaskedEmail(data.ownerEmail);
      setStep("otp");
      // Auto focus code input after render
      setTimeout(() => {
        const input = document.getElementById("business-code-input");
        if (input) input.focus();
      }, 100);
    } catch {
      setError("Error de conexión");
      setStep("idle");
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!code.trim() || code.length !== 6) {
      setError("Ingresá el código de 6 dígitos");
      return;
    }

    setStep("loading");
    try {
      const res = await fetch("/api/business/auth/verify-code", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ ownerId, code: code.trim() }),
      });

      if (res.status === 429) {
        const data = await res.json();
        setError(data.error || "Demasiados intentos");
        setStep("otp");
        return;
      }

      if (!res.ok) {
        setError("Código inválido o expirado");
        setStep("otp");
        return;
      }

      const data = await res.json();
      if (data.hasBusiness && data.slug) {
        navigate(`/gestionar/${data.slug}`, { replace: true });
      } else {
        navigate("/registro", { replace: true });
      }
    } catch {
      setError("Error de conexión");
      setStep("otp");
    }
  };

  const isSubmitting = step === "loading";

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>Panel de gestión</h1>
          <p className={styles.subtitle}>
            {step === "otp"
              ? `Te enviamos un código a ${maskedEmail}`
              : "Ingresá tu email y contraseña"}
          </p>
        </div>

        {step === "otp" ? (
          <form onSubmit={handleVerifyCode} className={styles.form}>
            <Input
              label="Código de 6 dígitos"
              icon={<Key size={18} />}
              type="text"
              id="business-code-input"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="000000"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
            />

            {error && <p className={styles.error}>{error}</p>}

            <Button type="submit" disabled={isSubmitting} className={styles.btn}>
              <LogIn size={18} />
              {isSubmitting ? "Ingresando..." : "Ingresar"}
            </Button>

            <button
              type="button"
              className={styles.backBtn}
              onClick={() => { setStep("idle"); setCode(""); setError(""); }}
            >
              Volver
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} className={styles.form}>
            <Input
              label="Email"
              icon={<Mail size={18} />}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              autoComplete="username"
              required
            />

            <Input
              label="Contraseña"
              icon={<Key size={18} />}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tu contraseña"
              autoComplete="current-password"
              required
            />

            {error && <p className={styles.error}>{error}</p>}

            <Button type="submit" disabled={isSubmitting} className={styles.btn}>
              {isSubmitting ? "Verificando..." : "Continuar"}
            </Button>

            <a href="/recuperar-contrasena?type=business" className={styles.forgot}>
              ¿Olvidaste tu contraseña?
            </a>
          </form>
        )}
      </div>
    </div>
  );
};

export default BusinessLoginPage;
