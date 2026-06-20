import { useEffect, useRef, useState } from "react";

interface UseScrollHideOptions {
  /** px: ignora micro-movimientos del dedo (ruido de scroll). Default 4. */
  minDelta?: number;
  /** ms: previene oscilación entre estados. Debe ser > duración de la transición CSS. Default 300. */
  cooldown?: number;
  /** Si true, solo activa la lógica en viewport <= mobileBreakpoint. Default false. */
  mobileOnly?: boolean;
  /** px: breakpoint para mobileOnly. Default 640. */
  mobileBreakpoint?: number;
  /** Gate global: si false, no registra el listener. Default true. */
  enabled?: boolean;
}

/**
 * Hide-on-scroll-down / show-on-scroll-up.
 *
 * Usa DIRECCIÓN de scroll (delta frame a frame), no posición absoluta: estés donde estés,
 * apenas arranques a subir, aparece — sin tener que volver al top.
 *
 * Anti-flickering con dos mecanismos:
 *   1) minDelta: ignora micro-movimientos/ruido del dedo.
 *   2) cooldown: después de un cambio, ignora el cambio opuesto por X ms — así no oscila
 *      cuando "tiemblás" en el borde. Debe ser mayor que la duración de la transición CSS
 *      para que una animación que arranca tenga tiempo de terminar antes de poder revertirse.
 *
 * @returns `{ ref, hidden }` — asignar `ref` al elemento y aplicar la clase colapsada
 *          según `hidden`.
 */
export function useScrollHide({
  minDelta = 4,
  cooldown = 300,
  mobileOnly = false,
  mobileBreakpoint = 640,
  enabled = true,
}: UseScrollHideOptions = {}) {
  const ref = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const lastChangeTime = useRef(0);

  useEffect(() => {
    if (!enabled) return;

    const isMobile = () => window.innerWidth <= mobileBreakpoint;

    // Reset al (re)montar / al re-habilitar
    setHidden(false);
    lastY.current = window.scrollY;
    lastChangeTime.current = 0;

    let ticking = false;

    const update = () => {
      ticking = false;

      // En desktop (cuando mobileOnly) no hay nada que ocultar: resetear y salir.
      if (mobileOnly && !isMobile()) {
        setHidden(false);
        lastY.current = window.scrollY;
        return;
      }

      const currentY = window.scrollY;
      const delta = currentY - lastY.current;
      lastY.current = currentY;

      // En cooldown: recién cambió de estado, ignorar el cambio opuesto para evitar oscilación.
      const now = performance.now();
      if (now - lastChangeTime.current < cooldown) return;

      if (delta > minDelta) {
        // Scrolleando DOWN -> ocultar.
        setHidden(true);
        lastChangeTime.current = now;
      } else if (delta < -minDelta) {
        // Scrolleando UP -> mostrar.
        setHidden(false);
        lastChangeTime.current = now;
      }
    };

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [enabled, mobileOnly, mobileBreakpoint, minDelta, cooldown]);

  return { ref, hidden };
}
