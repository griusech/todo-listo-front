import { useState, useCallback } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, X, Search } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useScrollHide } from "../../hooks/useScrollHide";
import { Button } from "../../components/ui";
import { isStandalonePath } from "./utils";
import { UserDropdown } from "./components/UserDropdown";
import { AuthGroup } from "./components/AuthGroup";
import { MobileNav } from "./components/MobileNav";
import { MobileDirectoryAvatar } from "./components/MobileDirectoryAvatar";
import { OrderNotificationBell } from "./components/OrderNotificationBell";
import styles from "./Header.module.css";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  const isLanding = location.pathname === "/";
  const isDirectory = location.pathname === "/directorio";
  const standalone = isStandalonePath(location.pathname);

  const searchTerm = searchParams.get("q") || "";
  const setSearchTerm = (value: string) => {
    setSearchParams(
      (prev) => {
        if (value) prev.set("q", value);
        else prev.delete("q");
        return prev;
      },
      { replace: true },
    );
  };

  // El BottomNav está visible en mobile cuando no estamos en home, no en /directorio sin sesión, ni standalone
  const bottomNavVisible = !(
    isLanding ||
    (isDirectory && !isAuthenticated) ||
    standalone
  );

  const handleLogout = useCallback(async () => {
    await logout();
    navigate("/");
  }, [logout, navigate]);

  // El search del header en /directorio mobile se oculta al scrollear down y
  // vuelve al scrollear up. Hook reutilizable; cooldown 300ms > transición CSS 200ms.
  const { ref: searchWrapRef, hidden: searchHidden } = useScrollHide({
    enabled: isDirectory,
    mobileOnly: true,
    mobileBreakpoint: 640,
    cooldown: 300,
    minDelta: 4,
  });

  return (
    <header className={styles.header}>
      <div         className={`${styles.container} ${isDirectory ? styles.container_hide_mobile : ""}`}>
        <div className={styles.logo_group}>
          {!isLanding && (
            <button className={styles.back_btn} onClick={() => navigate(-1)} aria-label="Volver atrás">
              <ArrowLeft size={22} />
            </button>
          )}
          <Link to="/" className={styles.logo}>
            <img
              src="/logo-sombras.png"
              alt="Todo Listo"
              className={styles.logo_img}
            />
          </Link>
        </div>

        <nav className={styles.nav}>
          {standalone ? null : (
            <>
              {isAuthenticated ? (
                <>
                  <OrderNotificationBell />
                  <UserDropdown user={user} onLogout={handleLogout} />
                </>
              ) : (
                <AuthGroup />
              )}
            </>
          )}
        </nav>

        <Button
          variant="ghost"
          size="sm"
          className={`${styles.mobile_menu} ${bottomNavVisible ? styles.hide_mobile : ""}`}
          aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          style={standalone ? { display: "none" } : undefined}
        >
          {mobileMenuOpen ? (
            <X size={22} />
          ) : (
            <>
              <span />
              <span />
              <span />
            </>
          )}
        </Button>
      </div>

      {isDirectory && (
        <div className={styles.mobile_user_bar}>
          <div className={styles.mobile_user_bar_top}>
            <Link to="/directorio" className={styles.mobile_user_bar_logo}>
              <img
                src="/logo-sombras.png"
                alt="Todo Listo"
                className={styles.mobile_user_bar_logo_img}
              />
            </Link>
            <div className={styles.mobile_user_bar_actions}>
              <OrderNotificationBell />
              <MobileDirectoryAvatar onLogout={handleLogout} />
            </div>
          </div>
          <div
            className={`${styles.mobile_search_wrap} ${searchHidden ? styles.mobile_search_wrap_collapsed : ""}`}
            ref={searchWrapRef}
          >
            <div className={styles.mobile_search_inner}>
              <Search size={16} className={styles.mobile_search_icon} />
              <input
                type="text"
                placeholder="¿Que te pinta hoy...?"
                className={styles.mobile_search_input}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  className={styles.mobile_search_clear}
                  onClick={() => setSearchTerm("")}
                  aria-label="Limpiar búsqueda"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <MobileNav
        open={mobileMenuOpen && !bottomNavVisible}
        isAuthenticated={isAuthenticated}
        user={user}
        showDirectoryLink={true}
        onClose={() => setMobileMenuOpen(false)}
        onLogout={handleLogout}
      />
    </header>
  );
};

export default Header;
