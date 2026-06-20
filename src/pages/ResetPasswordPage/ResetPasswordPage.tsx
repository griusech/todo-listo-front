import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Lock, KeyRound } from "lucide-react";
import { resetPassword } from "../../api";
import { Button, Input } from "../../components/ui";
import styles from "./ResetPasswordPage.module.css";

const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const { token } = useParams<{ token: string }>();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("Token no válido");
      return;
    }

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

    setLoading(true);
    try {
      const data = await resetPassword(token, password);
      if (data.error) {
        setError(data.error);
        return;
      }
      setSuccess(true);
    } catch {
      setError("Error de conexión. Intentá de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.success_box}>
            <KeyRound size={48} className={styles.success_icon} />
            <h3>Contraseña actualizada</h3>
            <p>Tu contraseña se restableció correctamente.</p>
            <Button variant="primary" size="lg" onClick={() => navigate('/iniciar-sesion')}>
              Ir a iniciar sesión
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Restablecer contraseña</h1>
        <p className={styles.subtitle}>Ingresá tu nueva contraseña</p>

        <form onSubmit={handleSubmit} className={styles.form}>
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

          <Button variant="primary" size="lg" type="submit" loading={loading} loadingText="Actualizando...">
            <KeyRound size={18} />
            Restablecer contraseña
          </Button>
        </form>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
