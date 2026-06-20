import { memo, useRef, useEffect, useCallback } from "react";
import styles from "./BusinessDirectory.module.css";
import type { MockMenuItem } from "../../data/mockBusinesses";
import { getCategoryMeta, formatPrice } from "./businessDirectory.types";

interface FeaturedSectionProps {
  items: MockMenuItem[];
  category: string;
  isOpen: boolean;
  onOpenItem: (item: MockMenuItem) => void;
}

const SCROLL_AMOUNT = 340;

const FeaturedSection = ({
  items,
  category,
  isOpen,
  onOpenItem,
}: FeaturedSectionProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLButtonElement>(null);
  const rightRef = useRef<HTMLButtonElement>(null);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    leftRef.current?.classList.toggle(styles.featured_arrow_hidden, el.scrollLeft <= 4);
    rightRef.current?.classList.toggle(
      styles.featured_arrow_hidden,
      el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    );
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    updateScrollState();

    el.addEventListener("scroll", updateScrollState, { passive: true });
    const ro = new ResizeObserver(updateScrollState);
    ro.observe(el);

    return () => {
      el.removeEventListener("scroll", updateScrollState);
      ro.disconnect();
    };
  }, [updateScrollState]);

  const scroll = useCallback((dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({
      left: dir === "left" ? -SCROLL_AMOUNT : SCROLL_AMOUNT,
      behavior: "smooth",
    });
  }, []);

  const featured = items.filter((i) => i.featured);
  if (featured.length === 0) return null;

  const cat = getCategoryMeta(category);

  return (
    <div className={styles.featured_section}>
      <div className={styles.featured_header}>
        <h2 className={styles.featured_title}>Platos recomendados</h2>
        <span className={styles.featured_badge}>✓ Fotos reales</span>
      </div>
      <div className={styles.featured_scroll_wrap}>
        <button
          ref={leftRef}
          className={`${styles.featured_arrow} ${styles.featured_arrow_left} ${styles.featured_arrow_hidden}`}
          onClick={() => scroll("left")}
          aria-label="Ver anteriores"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <div key={category} className={styles.featured_scroll} ref={scrollRef}>
          {featured.map((item) => {
            const menuItem = item as MockMenuItem;
            return (
              <div
                key={item.id}
                className={`${styles.featured_card} ${isOpen ? styles.featured_card_clickable : ""}`}
                onClick={() => isOpen && onOpenItem(menuItem)}
              >
                <div className={styles.featured_card_img_wrap}>
                  {menuItem.image ? (
                    <img
                      src={menuItem.image}
                      alt={item.name}
                      loading="lazy"
                      className={styles.featured_card_img}
                      onLoad={(e) => e.currentTarget.classList.add(styles.loaded)}
                    />
                  ) : (
                    <div className={styles.featured_card_img_placeholder}>
                      {cat.emoji}
                    </div>
                  )}
                  {menuItem.badge && (
                    <span className={styles.featured_card_badge}>
                      {menuItem.badge}
                    </span>
                  )}
                </div>
                <div className={styles.featured_card_body}>
                  <h3 className={styles.featured_card_name}>{item.name}</h3>
                  {item.description && (
                    <p className={styles.featured_card_desc}>
                      {item.description}
                    </p>
                  )}
                  <div className={styles.featured_card_price_row}>
                    <span className={styles.featured_card_price}>
                      {formatPrice(item.price)}
                    </span>
                    {menuItem.originalPrice && (
                      <span className={styles.featured_card_original}>
                        {formatPrice(menuItem.originalPrice)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <button
          ref={rightRef}
          className={`${styles.featured_arrow} ${styles.featured_arrow_right}`}
          onClick={() => scroll("right")}
          aria-label="Ver más"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default memo(FeaturedSection);
