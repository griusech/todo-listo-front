import { Clock, MapPin, Star, Heart } from "lucide-react";
import { memo, useRef, useEffect } from "react";
import {
  CATEGORY_BANNERS,
  getCategoryMeta,
  isBusinessOpen,
} from "../businessDirectory.types";
import type { MockBusiness } from "@/data/mockBusinesses";
import styles from "./BusinessCard.module.css";

const BusinessCardRaw = ({
  business,
  isFavorited: initialFav,
  onToggleFavorite,
  onSelect,
}: {
  business: MockBusiness;
  isFavorited?: boolean;
  onToggleFavorite?: (businessId: string, wasFavorited: boolean) => void;
  onSelect: (b: MockBusiness) => void;
}) => {
  const favBtnRef = useRef<HTMLButtonElement>(null);
  const isFavRef = useRef(!!initialFav);
  const primaryCat = business.categories[0] || 'otros';
  const cat = getCategoryMeta(primaryCat);
  const open = isBusinessOpen(business.openTime, business.closeTime);
  const coverSrc = business.banner || CATEGORY_BANNERS[primaryCat];

  /* Sync DOM when prop changes (initial API load, re-login, etc.) */
  useEffect(() => {
    isFavRef.current = !!initialFav;
    const btn = favBtnRef.current;
    if (!btn) return;
    btn.classList.toggle(styles.fav_btn_active, isFavRef.current);
    btn.setAttribute(
      "aria-label",
      isFavRef.current ? "Quitar de favoritos" : "Agregar a favoritos",
    );
  }, [initialFav]);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const btn = favBtnRef.current;
    if (!btn) return;

    btn.classList.toggle(styles.fav_btn_active);
    isFavRef.current = !isFavRef.current;
    btn.setAttribute(
      "aria-label",
      isFavRef.current ? "Quitar de favoritos" : "Agregar a favoritos",
    );
    /* Call API with the state BEFORE the toggle */
    onToggleFavorite?.(business.id, !isFavRef.current);
  };

  return (
    <div
      className={`${styles.card} ${!open ? styles.closed : ""}`}
      onClick={() => onSelect(business)}
    >
      <div className={styles.cover}>
        {coverSrc ? (
          <img
            src={coverSrc}
            alt={business.name}
            loading="lazy"
            className={styles.cover_img}
            onLoad={(e) => e.currentTarget.classList.add(styles.loaded)}
          />
        ) : (
          <div
            className={styles.cover_gradient}
            style={{ background: cat.gradient }}
          />
        )}
        {onToggleFavorite && (
          <button
            ref={favBtnRef}
            className={`${styles.fav_btn} ${initialFav ? styles.fav_btn_active : ""}`}
            onClick={handleFavoriteClick}
            aria-label={initialFav ? "Quitar de favoritos" : "Agregar a favoritos"}
          >
            <Heart size={16} />
          </button>
        )}
        <div className={styles.hours_overlay}>
          <Clock size={11} />
          <span>{business.openTime} - {business.closeTime}</span>
        </div>
        {!open && (
          <span className={styles.closed_badge}>Cerrado</span>
        )}
      </div>

      <div className={styles.body}>
        <div
          className={styles.avatar}
          style={business.image ? undefined : { background: cat.gradient }}
        >
          {business.image ? (
            <img src={business.image} alt={business.name} loading="lazy" className={styles.avatar_img} onLoad={(e) => e.currentTarget.classList.add(styles.loaded)} />
          ) : (
            <span className={styles.avatar_emoji}>{cat.emoji}</span>
          )}
        </div>

        <div className={styles.info}>
          <div className={styles.name_row}>
            <h2 className={styles.name}>{business.name}</h2>
            {business.rating > 0 && (
              <span className={styles.rating}>
                <Star size={13} fill="currentColor" />
                {business.rating.toFixed(1)}
              </span>
            )}
          </div>
          {(business.deliveryModes.includes("delivery") || business.deliveryModes.includes("retiro")) && (
            <div className={styles.mode_badges}>
              {business.deliveryModes.includes("delivery") && (
                <span className={styles.badge_delivery}>Envío</span>
              )}
              {business.deliveryModes.includes("retiro") && (
                <span className={styles.badge_retiro}>Retiro en local</span>
              )}
            </div>
          )}
          <div className={styles.meta_row}>
            <div className={styles.meta_item}>
              <Clock size={13} />
              <span>
                {business.estimatedTimeMin}-{business.estimatedTimeMax} min
              </span>
            </div>
            <div className={styles.meta_item}>
              <MapPin size={13} />
              <span>{business.address || business.neighborhood}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const BusinessCard = memo(BusinessCardRaw, (prev, next) => {
  return (
    prev.business.id === next.business.id &&
    prev.isFavorited === next.isFavorited &&
    prev.onToggleFavorite === next.onToggleFavorite &&
    prev.onSelect === next.onSelect
  );
});
