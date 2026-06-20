import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Phone, Lock, User, UserPlus } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { Button, Input } from "../../components/ui";
import styles from "./RegisterPage.module.css";

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register, isAuthenticated, loading: authLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  /* Si ya está logueado, redirigir a home */
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate]);

  if (authLoading) return null;
  if (isAuthenticated) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password || !name.trim() || !phone.trim()) {
      setError("Completá todos los campos obligatorios");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Email inválido");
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
      await register({
        email: email.trim(),
        password,
        name: name.trim(),
        surname: surname.trim(),
        phone: phone.trim(),
      });
      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al registrarse");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Crear cuenta</h1>
        <p className={styles.subtitle}>Registrate para gestionar tus pedidos</p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <Input
            label="Nombre"
            icon={<User size={18} />}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tu nombre"
            required
          />

          <Input
            label="Apellido"
            icon={<User size={18} />}
            value={surname}
            onChange={(e) => setSurname(e.target.value)}
            placeholder="Tu apellido"
          />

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
            label="Teléfono"
            icon={<Phone size={18} />}
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Ej: 358 123 4567"
            required
          />

          <Input
            label="Contraseña"
            icon={<Lock size={18} />}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 8 caracteres"
            autoComplete="new-password"
            required
            hint="Mínimo 8 caracteres, mayúscula, minúscula y número"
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

          <Button variant="primary" size="lg" type="submit" loading={loading} loadingText="Registrando...">
            <UserPlus size={18} />
            Crear cuenta
          </Button>
        </form>

        <div className={styles.links}>
          <Link to="/iniciar-sesion" className={styles.link}>
            ¿Ya tenés cuenta? Iniciá sesión
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
