import { useNavigate } from "react-router-dom";
import { User, Clock, Heart, Bug, ArrowLeft } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { getUserInitial } from "../../components/Header/utils";
import { BottomNav } from "../../components/Header/components/BottomNav";
import styles from "./MorePage.module.css";

const menuItems = [
  { icon: User, label: "Mi perfil", path: "/mi-perfil" },
  { icon: Clock, label: "Historial", path: "/mis-pedidos" },
  { icon: Heart, label: "Favoritos", path: "/favoritos" },
  { icon: Bug, label: "Reportar un error", path: null, external: "mailto:soporte@todolisto.app" },
];

const MorePage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className={styles.page}>
      {/* Header con background característico: avatar + logo debajo + nombre */}
      <header className={styles.header}>
        <button
          className={styles.back_btn}
          onClick={() => navigate(-1)}
          aria-label="Volver"
        >
          <ArrowLeft size={22} />
        </button>
        <div className={styles.user_info}>
          <div className={styles.avatar_col}>
            <div className={styles.avatar_wrap}>
              {user?.avatar ? (
                <img src={user.avatar} alt="Avatar" className={styles.avatar_img} />
              ) : (
                <span className={styles.avatar_letter}>
                  {getUserInitial(user)}
                </span>
              )}
            </div>
            <img src="/logo.png" alt="Todo Listo" className={styles.header_logo} />
          </div>
          <div className={styles.user_text}>
            <span className={styles.user_name}>
              {user?.name || "Invitado"}
            </span>
            {user?.surname && (
              <span className={styles.user_surname}>{user.surname}</span>
            )}
          </div>
        </div>
      </header>

      {/* Mi actividad */}
      <div className={styles.moreInforWrapper}>
        <span className={styles.section_title}>Mi actividad</span>

        {/* Menú full-width sin cartas ni flechas */}
        <div className={styles.menu}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                className={styles.menu_item}
                onClick={() => {
                  if (item.external) {
                    window.open(item.external, "_blank", "noopener");
                  } else if (item.path) {
                    navigate(item.path);
                  }
                }}
              >
                <Icon size={22} className={styles.menu_icon} />
                <span className={styles.menu_label}>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default MorePage;
