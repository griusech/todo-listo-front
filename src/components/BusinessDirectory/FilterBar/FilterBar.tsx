import { Search, X, ChevronLeft, ChevronRight } from "lucide-react";
import { memo, useRef, useEffect, useCallback } from "react";
import { CATEGORIES } from "../businessDirectory.types";
import { SwiperHero } from "./SwiperHero";
import styles from "./FilterBar.module.css";

interface FilterBarProps {
  searchTerm: string;
  selectedCategory: string | null;
  categoryCounts: Record<string, number>;
  onSearchChange: (value: string) => void;
  onCategoryChange: (cat: string | null) => void;
  isAuthenticated?: boolean;
}

const CAT_SCROLL_AMOUNT = 400;

export const FilterBar = memo(({
  searchTerm,
  selectedCategory,
  categoryCounts,
  onSearchChange,
  onCategoryChange,
  isAuthenticated,
}: FilterBarProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLButtonElement>(null);
  const rightRef = useRef<HTMLButtonElement>(null);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;

    // Oculta flecha + degradé de un extremo cuando no hay más contenido de ese lado.
    const setEnd = (at: boolean, arrow: React.RefObject<HTMLButtonElement | null>, fade: string) => {
      arrow.current?.classList.toggle(styles.arrow_hidden, at);
      wrapRef.current?.classList.toggle(fade, at);
    };

    setEnd(el.scrollLeft <= 4, leftRef, styles.no_left_fade);
    setEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4, rightRef, styles.no_right_fade);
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
      left: dir === "left" ? -CAT_SCROLL_AMOUNT : CAT_SCROLL_AMOUNT,
      behavior: "smooth",
    });
  }, []);

  return (
    <>
      <SwiperHero />

      <div className={`${styles.search} ${isAuthenticated ? styles.hide_mobile : ""}`}>
        <Search size={18} className={styles.search_icon} />
        <input
          type="text"
          placeholder="¿Qué te pinta hoy?"
          className={styles.search_input}
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        {searchTerm && (
          <button
            className={styles.search_clear}
            onClick={() => onSearchChange("")}
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className={`${styles.scroll_wrap} ${styles.no_left_fade}`} ref={wrapRef}>
        <button
          ref={leftRef}
          className={`${styles.arrow} ${styles.arrow_left} ${styles.arrow_hidden}`}
          onClick={() => scroll("left")}
          aria-label="Ver anteriores"
        >
          <ChevronLeft size={20} />
        </button>
        <div className={styles.row} ref={scrollRef}>
          {CATEGORIES.map((cat) => {
            const count = categoryCounts[cat.value] || 0;
            if (count === 0) return null;
            return (
              <button
                key={cat.value}
                className={`${styles.card} ${selectedCategory === cat.value ? styles.card_active : ""}`}
                onClick={() =>
                  onCategoryChange(
                    selectedCategory === cat.value ? null : cat.value,
                  )
                }
              >
                <div className={styles.card_img_wrap}>
                  <img
                    src={cat.image}
                    alt={cat.label}
                    className={styles.card_img}
                  />
                </div>
                <span className={styles.card_label}>{cat.label}</span>
              </button>
            );
          })}
        </div>
        <button
          ref={rightRef}
          className={`${styles.arrow} ${styles.arrow_right}`}
          onClick={() => scroll("right")}
          aria-label="Ver más"
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </>
  );
});
