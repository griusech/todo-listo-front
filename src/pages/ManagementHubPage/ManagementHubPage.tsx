import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Store, ClipboardList, LogOut } from "lucide-react";
import { Button } from "../../components/ui";
import styles from "./ManagementHubPage.module.css";

const ManagementHubPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slug) {
      navigate("/");
      return;
    }

    (async () => {
      try {
        const res = await fetch("/api/business/auth/verify", {
          method: "POST",
          credentials: "include",
        });

        const data = await res.json();

        if (!data.ok) {
          navigate("/gestionar", { replace: true });
          return;
        }

        // Verificar que el owner tiene este slug
        if (!data.hasBusiness || data.slug !== slug) {
          // Si tiene otro comercio, redirigir a su slug
          if (data.hasBusiness && data.slug) {
            navigate(`/gestionar/${data.slug}`, { replace: true });
          } else {
            // No tiene comercio registrado → al registro
            navigate("/registro", { replace: true });
          }
          return;
        }

        setAuthorized(true);
        setChecking(false);
      } catch {
        setError("Error de conexión");
        setChecking(false);
      }
    })();
  }, [slug, navigate]);

  if (checking) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <p className={styles.subtitle}>Verificando acceso...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <p className={styles.error}>{error}</p>
          <Button variant="primary" onClick={() => navigate("/gestionar")}>
            Volver al inicio
          </Button>
        </div>
      </div>
    );
  }

  if (!authorized) return null;

  const handleLogout = async () => {
    try {
      await fetch("/api/business/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // Si falla, igual redirigimos
    }
    navigate("/gestionar", { replace: true });
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.logout_row}>
          <button className={styles.logout_btn} onClick={handleLogout} type="button">
            <LogOut size={16} />
            Cerrar sesión
          </button>
        </div>

        <h1 className={styles.title}>¿Qué necesitás hacer?</h1>
        <p className={styles.subtitle}>
          Elegí una opción para gestionar tu comercio
        </p>

        <div className={styles.grid}>
          <button
            className={styles.hub_button}
            onClick={() => navigate(`/registro`, { state: { editSlug: slug } })}
          >
            <span className={styles.icon_wrapper}>
              <Store size={40} />
            </span>
            <span className={styles.button_label}>Editar / Actualizar</span>
            <span className={styles.button_hint}>
              Cambiar datos, horarios o menú
            </span>
          </button>

          <button
            className={styles.hub_button}
            onClick={() => navigate(`/gestionar/${slug}/pedidos`)}
          >
            <span className={styles.icon_wrapper}>
              <ClipboardList size={40} />
            </span>
            <span className={styles.button_label}>Ver mis pedidos</span>
            <span className={styles.button_hint}>
              Ver y gestionar pedidos recibidos
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ManagementHubPage;
