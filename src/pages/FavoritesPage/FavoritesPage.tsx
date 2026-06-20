import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, Store, ArrowRight, Loader } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { getFavoriteBusinesses } from "../../api";
import { toMockBusiness } from "../../components/BusinessDirectory/businessDirectory.types";
import type { BusinessFromAPI } from "../../components/BusinessDirectory/businessDirectory.types";
import type { MockBusiness } from "../../data/mockBusinesses";
import styles from "./FavoritesPage.module.css";

const FavoritesPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<MockBusiness[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    getFavoriteBusinesses()
      .then((data: BusinessFromAPI[]) => setFavorites(data.map(toMockBusiness)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Heart size={22} className={styles.header_icon} />
        <h1 className={styles.title}>Mis favoritos</h1>
        <span className={styles.count}>{favorites.length}</span>
      </div>

      {loading ? (
        <div className={styles.loading}>
          <Loader size={20} className={styles.spinner} />
          <span>Cargando favoritos...</span>
        </div>
      ) : favorites.length === 0 ? (
        <div className={styles.empty}>
          <Heart size={40} className={styles.empty_icon} />
          <p className={styles.empty_text}>
            Todavía no tenés comercios favoritos.
          </p>
          <p className={styles.empty_hint}>
            Explorá el directorio y agregá tus preferidos con el corazón.
          </p>
          <button
            className={styles.explore_btn}
            onClick={() => navigate("/directorio")}
          >
            Ir al directorio
          </button>
        </div>
      ) : (
        <div className={styles.list}>
          {favorites.map((biz) => (
            <div
              key={biz.id}
              className={styles.card}
              onClick={() => navigate(`/directorio?slug=${biz.slug}`)}
            >
              {biz.image ? (
                <img src={biz.image} alt={biz.name} className={styles.card_img} />
              ) : (
                <div className={styles.card_fallback}>
                  <Store size={22} />
                </div>
              )}
              <div className={styles.card_info}>
                <span className={styles.card_name}>{biz.name}</span>
                <span className={styles.card_meta}>
                  {biz.neighborhood || biz.address}
                </span>
              </div>
              <ArrowRight size={18} className={styles.card_arrow} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FavoritesPage;
