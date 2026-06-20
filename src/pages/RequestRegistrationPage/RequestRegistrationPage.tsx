import { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { Mail, MailOpen, Building2, User, Phone, CheckCircle, Info } from "lucide-react";
import { submitRegistrationRequest, verifyRegistrationRequest } from "../../api";
import { Button, Input } from "../../components/ui";
import styles from "./RequestRegistrationPage.module.css";

type Step = "form" | "verify" | "success";

interface FormData {
  business_name: string;
  owner_name: string;
  email: string;
  phone: string;
  website: string; // honeypot
}

const INITIAL_FORM: FormData = {
  business_name: "",
  owner_name: "",
  email: "",
  phone: "",
  website: "",
};

const RequestRegistrationPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [step, setStep] = useState<Step>("form");
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);

  // Timestamp de carga de página para anti-bot
  const pageTs = useRef(Date.now());

  // ── Step 2: verify automático desde URL ──
  const verifyToken = searchParams.get("verify");
  const verifyDoneRef = useRef(false);

  useEffect(() => {
    if (verifyToken && !verifyDoneRef.current) {
      verifyDoneRef.current = true;
      setStep("verify");
      setVerifying(true);
      setError("");

      verifyRegistrationRequest(verifyToken)
        .then((res) => {
          if (res.ok) {
            setStep("success");
          } else {
            setError(res.error || "Token inválido o expirado.");
          }
        })
        .catch(() => {
          setError("Error de conexión. Intentá de nuevo.");
        })
        .finally(() => {
          setVerifying(false);
        });
    }
  }, [verifyToken]);

  // ── Step 1: validación client-side ──
  const validate = (): string | null => {
    if (!form.business_name.trim()) return "El nombre del comercio es obligatorio.";
    if (!form.owner_name.trim()) return "El nombre y apellido del titular es obligatorio.";
    if (!form.email.trim()) return "El email es obligatorio.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      return "Ingresá un email válido.";
    if (!form.phone.trim()) return "El teléfono es obligatorio.";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSending(true);
    try {
      const res = await submitRegistrationRequest({
        ...form,
        _ts: pageTs.current,
      });
      if (!res.ok) {
        setError(res.error || "Error al enviar solicitud");
        return;
      }
      if (res.warning) setWarning(res.warning);
      setStep("verify");
    } catch {
      setError("Error de conexión. Intentá de nuevo.");
    } finally {
      setSending(false);
    }
  };

  const updateField = (field: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError("");
  };

  // ── Step 3: success ──
  if (step === "success") {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.success_box}>
            <div className={styles.success_icon_wrap}>
              <CheckCircle size={44} className={styles.success_icon} />
            </div>
            <h3>Solicitud enviada</h3>
            <p>
              Cuando aprobemos tu solicitud te va a llegar un mail con el link
              para completar el registro.
            </p>
            <Button variant="primary" size="lg" onClick={() => navigate("/")}>
              Volver al inicio
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Sumá tu comercio</h1>

        {step === "form" && (
          <>
            <p className={styles.subtitle}>
              Completá el formulario y te enviamos un link para verificar.
            </p>

            <form onSubmit={handleSubmit} className={styles.form}>
              {/* Honeypot — invisible para humanos, fuera de la pantalla para evitar autofill */}
              <input
                type="text"
                name="website"
                autoComplete="off"
                tabIndex={-1}
                className={styles.honeypot}
                value={form.website}
                onChange={(e) => updateField("website", e.target.value)}
              />

              <Input
                label="Nombre del comercio"
                icon={<Building2 size={18} />}
                type="text"
                value={form.business_name}
                onChange={(e) => updateField("business_name", e.target.value)}
                placeholder="Ej: Pizzería La Esquina"
                required
              />

              <Input
                label="Nombre y apellido"
                icon={<User size={18} />}
                type="text"
                value={form.owner_name}
                onChange={(e) => updateField("owner_name", e.target.value)}
                placeholder="Ej: Juan Pérez"
                required
              />

              <Input
                label="Email"
                icon={<Mail size={18} />}
                type="email"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                placeholder="tu@email.com"
                required
              />

              <Input
                label="Teléfono"
                icon={<Phone size={18} />}
                type="tel"
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                placeholder="Ej: 3547 123456"
                required
              />

              {error && <p className={styles.error}>{error}</p>}

              <Button
                variant="primary"
                size="lg"
                type="submit"
                loading={sending}
                loadingText="Enviando..."
              >
                Enviar solicitud
              </Button>
            </form>
          </>
        )}

        {step === "verify" && (
          <div className={styles.verify_box}>
            <div className={styles.verify_icon_wrap}>
              <MailOpen size={40} className={styles.verify_icon} />
            </div>
            <h2 className={styles.verify_title}>Revisá tu correo</h2>
            <p className={styles.verify_text}>
              Te enviamos un link de verificación a
            </p>

            <div className={styles.email_chip}>
              <Mail size={16} />
              <span>{form.email || "tu correo"}</span>
            </div>

            <p className={styles.verify_subtext}>
              Hacé click en el link del mail para confirmar tu solicitud.
            </p>

            {warning && <p className={styles.warning}>{warning}</p>}

            {verifying && (
              <div className={styles.verifying_box}>
                <div className={styles.spinner} />
                <p>Verificando...</p>
              </div>
            )}

            {error && <p className={styles.error}>{error}</p>}

            {!verifyToken && !verifying && (
              <div className={styles.hint_box}>
                <Info size={18} className={styles.hint_icon} />
                <p className={styles.hint}>
                  ¿No recibiste el mail? Revisá la carpeta de spam o intentá de
                  nuevo más tarde.
                </p>
              </div>
            )}
          </div>
        )}

        <div className={styles.links}>
          <Link to="/" className={styles.link}>
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RequestRegistrationPage;
