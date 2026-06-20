import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, User, ShoppingBag, LogIn } from "lucide-react";
import { useAuth } from "../../../contexts/AuthContext";
import { getUserInitial } from "../utils";
import { useClickOutside } from "../hooks/useClickOutside";
import styles from "../Header.module.css";

interface MobileDirectoryAvatarProps {
  onLogout: () => void;
}

export const MobileDirectoryAvatar = ({ onLogout }: MobileDirectoryAvatarProps) => {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const ref = useClickOutside(() => setOpen(false));

  const close = () => setOpen(false);

  if (!isAuthenticated) {
    return (
      <button
        className={styles.mobile_dir_avatar_btn}
        onClick={() => navigate("/iniciar-sesion?redirect=/directorio")}
        aria-label="Iniciar sesión"
      >
        <LogIn size={20} />
      </button>
    );
  }

  return (
    <div className={styles.mobile_dir_avatar_wrap} ref={ref}>
      <button
        className={styles.mobile_dir_avatar_btn}
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Menú de usuario"
      >
        {user?.avatar ? (
          <img src={user.avatar} alt="" className={styles.mobile_dir_avatar_img} />
        ) : (
          <span className={styles.mobile_dir_avatar_letter}>
            {getUserInitial(user)}
          </span>
        )}
      </button>

      {open && (
        <div className={styles.mobile_dir_dropdown}>
          <div className={styles.mobile_dir_dropdown_header}>
            <span className={styles.mobile_dir_dropdown_header_avatar}>
              {user?.avatar ? (
                <img src={user.avatar} alt="" className={styles.mobile_dir_dropdown_header_avatar_img} />
              ) : (
                getUserInitial(user)
              )}
            </span>
            <div className={styles.mobile_dir_dropdown_header_info}>
              <span className={styles.mobile_dir_dropdown_name}>
                {user?.name} {user?.surname}
              </span>
              <span className={styles.mobile_dir_dropdown_email}>
                {user?.email}
              </span>
            </div>
          </div>
          <div className={styles.mobile_dir_dropdown_divider} />
          <Link
            to="/mis-pedidos"
            className={styles.mobile_dir_dropdown_item}
            onClick={close}
          >
            <ShoppingBag size={16} />
            Mis pedidos
          </Link>
          <Link
            to="/mi-perfil"
            className={styles.mobile_dir_dropdown_item}
            onClick={close}
          >
            <User size={16} />
            Mi perfil
          </Link>
          <div className={styles.mobile_dir_dropdown_divider} />
          <button
            className={styles.mobile_dir_dropdown_item}
            onClick={() => { close(); onLogout(); }}
          >
            <LogOut size={16} />
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
};
