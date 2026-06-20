import { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Search, ArrowRight, ChevronLeft, ChevronRight, Store, Info } from "lucide-react";
import { CATEGORIES } from "../BusinessDirectory/businessDirectory.types";
import styles from "./Hero.module.css";

const Hero = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [searchParams] = useSearchParams();
  const selectedCategory = searchParams.get("categoria");
  const catRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = () => {
    const el = catRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  };

  useEffect(() => {
    const el = catRef.current;
    if (!el) return;
    checkScroll();
    el.addEventListener("scroll", checkScroll, { passive: true });
    const ro = new ResizeObserver(checkScroll);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", checkScroll);
      ro.disconnect();
    };
  }, []);

  const scrollBy = (dir: "left" | "right") => {
    const el = catRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("button, a");
    const step = card ? card.offsetWidth + 16 : 160;
    el.scrollBy({ left: dir === "left" ? -step : step, behavior: "smooth" });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(search.trim() ? `/directorio?q=${encodeURIComponent(search.trim())}` : "/directorio");
  };

  return (
    <section className={styles.hero}>
      {/* Full-bleed food background */}
      <div
        className={styles.bg}
        style={{
          backgroundImage: `url(https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&h=900&fit=crop)`,
        }}
      />
      <div className={styles.bg_overlay} />
      <div className={styles.bg_gradient} />

      <div className={styles.inner}>
        <div className={styles.badge}>Ucacha, Córdoba</div>

        <h1 className={styles.title}>
          ¿Qué se te <span className={styles.highlight}>antoja</span> hoy?
        </h1>

        {/* Search */}
        <form className={styles.search_form} onSubmit={handleSearch}>
          <Search size={18} className={styles.search_icon} />
          <input
            type="text"
            className={styles.search_input}
            placeholder="Pizza, Pollo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className={styles.search_btn} aria-label="Buscar">
            <ArrowRight size={18} />
          </button>
        </form>

        {/* Browse all shortcut */}
        <Link to="/directorio" className={styles.browse_all}>
          <Store size={16} />
          Ver que pedir
          <ArrowRight size={14} className={styles.browse_all_arrow} />
        </Link>
      </div>

      {/* Category cards — full width (fuera de .inner) */}
      <div className={styles.cat_wrapper}>
        {canScrollLeft && (
          <button
            className={`${styles.scroll_arrow} ${styles.scroll_left}`}
            onClick={() => scrollBy("left")}
            aria-label="Anterior"
          >
            <ChevronLeft size={20} />
          </button>
        )}

        <div className={styles.categories} ref={catRef}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              className={`${styles.card} ${selectedCategory === cat.value ? styles.card_active : ""}`}
              onClick={() => navigate(`/directorio?categoria=${cat.value}`)}
            >
              <div className={styles.card_img}>
                <img
                  src={cat.image}
                  alt={cat.label}
                  className={styles.card_img_tag}
                />
              </div>
              <span className={styles.card_label}>{cat.label}</span>
            </button>
          ))}
        </div>

        {canScrollRight && (
          <button
            className={`${styles.scroll_arrow} ${styles.scroll_right}`}
            onClick={() => scrollBy("right")}
            aria-label="Siguiente"
          >
            <ChevronRight size={20} />
          </button>
        )}
      </div>

      <div className={styles.inner}>
        <div className={styles.actions}>
          <Link to="/sumar-comercio" className={styles.action_primary}>
            <Store size={16} />
            ¿Tenés un comercio? Sumalo
          </Link>
          <Link to="/como-funciona" className={styles.action_secondary}>
            <Info size={14} />
            ¿Cómo funciona?
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Hero;
