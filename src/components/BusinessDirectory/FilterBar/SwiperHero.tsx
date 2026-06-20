import { useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import type { Swiper as SwiperClass } from "swiper";
import { Pause, Play } from "lucide-react";
import styles from "./FilterBar.module.css";

const HERO_SLIDES = [
  {
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1100&h=400&q=80",
  },
  {
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1100&h=400&q=80",
  },
  {
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1100&h=400&q=80",
  },
  {
    image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=1100&h=400&q=80",
  },
];

const AUTO_PLAY_MS = 5000;

export const SwiperHero = () => {
  const swiperRef = useRef<SwiperClass | null>(null);
  const pausedRef = useRef(false);
  const btnRef = useRef<HTMLButtonElement>(null);

  const togglePause = () => {
    pausedRef.current = !pausedRef.current;
    if (pausedRef.current) {
      swiperRef.current?.autoplay?.stop();
    } else {
      swiperRef.current?.autoplay?.start();
    }
    btnRef.current?.classList.toggle(styles.paused);
  };

  return (
    <div className={styles.carousel}>
      <Swiper
        onSwiper={(s: SwiperClass) => { swiperRef.current = s; }}
        modules={[Autoplay, Pagination]}
        autoplay={{
          delay: AUTO_PLAY_MS,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        pagination={{
          clickable: true,
          bulletClass: styles.carousel_dot,
          bulletActiveClass: styles.carousel_dot_active,
        }}
        loop
        slidesPerView={1}
        className={styles.swiper}
      >
        {HERO_SLIDES.map((slide, i) => (
          <SwiperSlide key={i}>
            <div
              className={styles.slide_bg}
              style={{ backgroundImage: `url(${slide.image})` }}
            />
          </SwiperSlide>
        ))}
      </Swiper>
      <div className={styles.carousel_overlay} />
      <div className={styles.carousel_content}>
        <h1>Encontrá tu comida favorita</h1>
        <p className={styles.sub}>
          Descubrí los mejores comercios del pueblo
        </p>
      </div>

      <button
        ref={btnRef}
        className={styles.carousel_pause_btn}
        onClick={togglePause}
        aria-label="Pausar o reanudar"
      >
        <Play size={14} className={styles.icon_play} />
        <Pause size={14} className={styles.icon_pause} />
      </button>
    </div>
  );
};
