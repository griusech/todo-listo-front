import { useLocation } from "react-router-dom";
import { Outlet } from "react-router-dom";
import { BusinessHeader } from "../../components/BusinessHeader/BusinessHeader";
import styles from "./BusinessLayout.module.css";

/**
 * Layout separado para la sección /gestionar.
 * No tiene Header, BottomNav, ni nada de la app de cliente.
 * Es autocontenido — como una mini-app dentro de la misma SPA.
 */
const BusinessLayout = () => {
  const location = useLocation();
  // Mostrar el BusinessHeader solo cuando hay un slug en la ruta
  const hasSlug = location.pathname.match(/^\/gestionar\/[^/]+/);

  return (
    <div className={styles.wrapper}>
      {hasSlug && <BusinessHeader />}
      <Outlet />
    </div>
  );
};

export default BusinessLayout;
