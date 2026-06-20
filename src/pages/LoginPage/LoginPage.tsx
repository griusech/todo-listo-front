import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { Mail, Lock, LogIn } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { Button, Input } from "../../components/ui";
import { isSafeRedirect } from "../../utils/isSafeRedirect";
import styles from "./LoginPage.module.css";

const LoginPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, isAuthenticated, loading: authLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  /* Si ya está logueado, redirigir a home */
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      const redirectParam = searchParams.get("redirect");
      const redirect = isSafeRedirect(redirectParam) ? redirectParam! : "/";
      navigate(redirect, { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate, searchParams]);

  if (authLoading) return null;
  if (isAuthenticated) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Completá email y contraseña");
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password);
      const redirectParam = searchParams.get("redirect");
      const redirect = isSafeRedirect(redirectParam) ? redirectParam! : "/";
      navigate(redirect, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Iniciar sesión</h1>
        <p className={styles.subtitle}>Ingresá tu email y contraseña</p>

        <form onSubmit={handleSubmit} className={styles.form}>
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
            icon={<Lock size={18} />}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Tu contraseña"
            autoComplete="current-password"
            required
          />

          {error && <p className={styles.error}>{error}</p>}

          <Button variant="primary" size="lg" type="submit" loading={loading} loadingText="Ingresando...">
            <LogIn size={18} />
            Ingresar
          </Button>
        </form>

        <div className={styles.links}>
          <Link to="/registrarse" className={styles.link}>
            ¿No tenés cuenta? Registrate
          </Link>
          <Link to="/recuperar-contrasena" className={styles.link}>
            ¿Olvidaste tu contraseña?
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
