import { Link } from "react-router-dom";
import { LogIn, UserPlus } from "lucide-react";
import styles from "../Header.module.css";

export const AuthGroup = () => (
  <div className={styles.auth_group}>
    <Link to="/iniciar-sesion" className={styles.nav_btn_secondary}>
      <LogIn size={16} />
      Iniciar sesión
    </Link>
    <Link to="/registrarse" className={styles.nav_btn_primary}>
      <UserPlus size={16} />
      Registrarse
    </Link>
  </div>
);
