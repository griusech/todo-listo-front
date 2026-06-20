import { useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, User, Heart, LogOut, ChevronDown } from "lucide-react";
import { useClickOutside } from "../hooks/useClickOutside";
import { getUserInitial } from "../utils";
import type { User as UserType } from "../../../types/user";
import styles from "../Header.module.css";

interface UserDropdownProps {
  user: UserType | null;
  onLogout: () => void;
}

export const UserDropdown = ({ user, onLogout }: UserDropdownProps) => {
  const [open, setOpen] = useState(false);
  const ref = useClickOutside(() => setOpen(false));

  return (
    <div className={styles.user_menu_wrap} ref={ref}>
      <button
        className={styles.user_avatar}
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Menú de usuario"
      >
        {user?.avatar ? (
          <img src={user.avatar} alt="" className={styles.user_avatar_img} />
        ) : (
          <span className={styles.user_avatar_letter}>
            {getUserInitial(user)}
          </span>
        )}
        <ChevronDown
          size={14}
          className={`${styles.chevron} ${open ? styles.chevron_open : ""}`}
        />
      </button>

      {open && (
        <div className={styles.user_dropdown}>
          <div className={styles.user_dropdown_header}>
            <span className={styles.user_dropdown_name}>
              {user?.name} {user?.surname}
            </span>
            <span className={styles.user_dropdown_email}>{user?.email}</span>
          </div>
          <div className={styles.user_dropdown_divider} />
          <Link
            to="/mis-pedidos"
            className={styles.user_dropdown_item}
            onClick={() => setOpen(false)}
          >
            <ShoppingBag size={16} />
            Mis pedidos
          </Link>
          <Link
            to="/mi-perfil"
            className={styles.user_dropdown_item}
            onClick={() => setOpen(false)}
          >
            <User size={16} />
            Mi perfil
          </Link>
          <Link
            to="/favoritos"
            className={styles.user_dropdown_item}
            onClick={() => setOpen(false)}
          >
            <Heart size={16} />
            Favoritos
          </Link>
          <div className={styles.user_dropdown_divider} />
          <button
            className={styles.user_dropdown_item}
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
          >
            <LogOut size={16} />
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
};
