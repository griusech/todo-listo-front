import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ChevronDown, User, LogOut } from "lucide-react";
import styles from "./BusinessHeader.module.css";

interface BusinessSessionData {
  owner: { id: string; email: string; name: string; surname: string; avatar?: string };
  businessName: string;
  businessImage: string;
}

export const BusinessHeader = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<BusinessSessionData | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!slug) return;

    (async () => {
      try {
        const res = await fetch("/api/business/auth/verify", {
          method: "POST",
          credentials: "include",
        });
        const json = await res.json();
        if (json.ok && json.slug === slug) {
          setData(json);
        }
      } catch {
        // si falla, no mostramos nada
      }
    })();
  }, [slug]);

  // Cerrar dropdown al hacer click fuera
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (!slug || !data) return null;

  const avatarInitial = (data.owner.name || data.businessName || "C")[0].toUpperCase();

  const handleLogout = async () => {
    try {
      await fetch("/api/business/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // igual redirigimos
    }
    navigate("/gestionar", { replace: true });
  };

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.left}>
          {data.businessImage ? (
            <img
              src={data.businessImage}
              alt={data.businessName}
              className={styles.logo_img}
            />
          ) : (
            <div className={styles.logo_fallback}>
              {data.businessName?.[0]?.toUpperCase() || "C"}
            </div>
          )}
          <div className={styles.info}>
            <span className={styles.name}>{data.businessName}</span>
          </div>
        </div>

        <div className={styles.right} ref={dropdownRef}>
          <button
            className={styles.avatar_btn}
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-label="Menú del comercio"
          >
            {data.owner.avatar ? (
              <img src={data.owner.avatar} alt="" className={styles.avatar_img} />
            ) : (
              <span className={styles.avatar_letter}>{avatarInitial}</span>
            )}
            <ChevronDown
              size={14}
              className={`${styles.chevron} ${dropdownOpen ? styles.chevron_open : ""}`}
            />
          </button>

          {dropdownOpen && (
            <div className={styles.dropdown}>
              <div className={styles.dropdown_header}>
                <span className={styles.dropdown_name}>
                  {data.owner.name} {data.owner.surname}
                </span>
                <span className={styles.dropdown_email}>{data.owner.email}</span>
              </div>
              <div className={styles.dropdown_divider} />
              <button
                className={styles.dropdown_item}
                onClick={() => {
                  setDropdownOpen(false);
                  navigate(`/gestionar/${data.slug}/perfil`);
                }}
              >
                <User size={16} />
                Mi perfil
              </button>
              <div className={styles.dropdown_divider} />
              <button
                className={styles.dropdown_item}
                onClick={() => {
                  setDropdownOpen(false);
                  handleLogout();
                }}
              >
                <LogOut size={16} />
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
