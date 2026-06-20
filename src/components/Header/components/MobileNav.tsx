import { Link } from "react-router-dom";
import {
  Store,
  ShoppingBag,
  User,
  LogOut,
  LogIn,
  UserPlus,
} from "lucide-react";
import { getUserInitial } from "../utils";
import type { User as UserType } from "../../../types/user";
import styles from "../Header.module.css";

interface MobileNavProps {
  open: boolean;
  isAuthenticated: boolean;
  user: UserType | null;
  showDirectoryLink: boolean;
  onClose: () => void;
  onLogout: () => void;
}

export const MobileNav = ({
  open,
  isAuthenticated,
  user,
  showDirectoryLink,
  onClose,
  onLogout,
}: MobileNavProps) => {
  if (!open) return null;

  return (
    <div className={styles.mobile_nav}>
      <div className={styles.mobile_divider} />

      {isAuthenticated ? (
        <>
          <div className={styles.mobile_user_header}>
            <div className={styles.mobile_user_avatar}>
              {getUserInitial(user)}
            </div>
            <div>
              <div className={styles.mobile_user_name}>
                {user?.name} {user?.surname}
              </div>
              <div className={styles.mobile_user_email}>{user?.email}</div>
            </div>
          </div>
          <div className={styles.mobile_divider} />
          {showDirectoryLink && (
            <Link
              to="/directorio"
              className={styles.mobile_nav_secondary}
              onClick={onClose}
            >
              <Store size={16} /> Ver comercios
            </Link>
          )}
          <Link
            to="/mis-pedidos"
            className={styles.mobile_nav_secondary}
            onClick={onClose}
          >
            <ShoppingBag size={16} /> Mis pedidos
          </Link>
          <Link
            to="/mi-perfil"
            className={styles.mobile_nav_secondary}
            onClick={onClose}
          >
            <User size={16} /> Mi perfil
          </Link>
          <div className={styles.mobile_divider} />
          <button
            className={styles.mobile_nav_logout}
            onClick={() => {
              onClose();
              onLogout();
            }}
          >
            <LogOut size={14} /> Cerrar sesión
          </button>
        </>
      ) : (
        <>
          <Link
            to="/iniciar-sesion"
            className={styles.mobile_nav_secondary}
            onClick={onClose}
          >
            <LogIn size={16} /> Iniciar sesión
          </Link>
          <Link
            to="/registrarse"
            className={styles.mobile_nav_primary}
            onClick={onClose}
          >
            <UserPlus size={16} /> Registrarse
          </Link>
        </>
      )}
    </div>
  );
};
