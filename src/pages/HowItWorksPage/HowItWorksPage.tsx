import styles from "./HowItWorksPage.module.css";
import {
  Store,
  ShoppingBag,
  Smartphone,
  Send,
  CheckCircle,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import { Link } from "react-router-dom";

const HowItWorksPage = () => {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.hero_content}>
          <span className={styles.badge}>🔥 Así funciona</span>
          <h1 className={styles.title}>
            La forma más fácil de{" "}
            <span className={styles.highlight}>pedir</span> y{" "}
            <span className={styles.highlight}>vender</span> comida en tu pueblo
          </h1>
          <p className={styles.subtitle}>
            Sin apps complicadas, sin comisiones, sin vueltas. Todo desde la web,
            simple y directo.
          </p>
        </div>
      </section>

      {/* ============ PARA VECINOS ============ */}
      <section className={styles.section}>
        <div className={styles.section_container}>
          <div className={styles.section_tag}>
            <ShoppingBag size={18} />
            <span>Para vecinos</span>
          </div>
          <h2 className={styles.section_title}>
            ¿Tenés ganas de comer algo rico?
          </h2>
          <p className={styles.section_desc}>
            Encontrá los comercios de tu pueblo, mirá sus productos y pedí
            directo desde la web en 3 pasos.
          </p>

          <div className={styles.steps_grid}>
            <div className={styles.step_card}>
              <div className={styles.step_number}>1</div>
              <div
                className={`${styles.step_icon_wrap} ${styles.icon_bg_primary}`}
              >
                <Smartphone
                  size={28}
                  className={`${styles.step_icon} ${styles.icon_primary}`}
                />
              </div>
              <h3 className={styles.step_title}>Buscá tu comida favorita</h3>
              <p className={styles.step_text}>
                Entrá al directorio, buscá por categoría —pizzas, hamburguesas,
                empanadas— y encontrá el comercio que más te guste.
              </p>
            </div>

            <div className={styles.step_card}>
              <div className={styles.step_number}>2</div>
              <div
                className={`${styles.step_icon_wrap} ${styles.icon_bg_warning}`}
              >
                <ShoppingBag
                  size={28}
                  className={`${styles.step_icon} ${styles.icon_warning}`}
                />
              </div>
              <h3 className={styles.step_title}>Armá tu pedido</h3>
              <p className={styles.step_text}>
                Elegí los productos que quieras, la cantidad, y armá tu carrito.
                Ves los precios y el total antes de pedir.
              </p>
            </div>

            <div className={styles.step_card}>
              <div className={styles.step_number}>3</div>
              <div
                className={`${styles.step_icon_wrap} ${styles.icon_bg_success}`}
              >
                <Send
                  size={28}
                  className={`${styles.step_icon} ${styles.icon_success}`}
                />
              </div>
              <h3 className={styles.step_title}>Confirmá tu pedido</h3>
              <p className={styles.step_text}>
                Revisá tu carrito, elegí cómo pagar y enviá el pedido. El
                comercio lo recibe al instante y te confirma. Así de simple.
              </p>
            </div>
          </div>

          <div className={styles.cta_row}>
            <Link to="/directorio" className={styles.btn_primary}>
              Ver comercios de mi pueblo
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ============ DIVISOR ============ */}
      <div className={styles.divider}>
        <span className={styles.divider_text}>Y si tenés un comercio...</span>
      </div>

      {/* ============ PARA COMERCIANTES ============ */}
      <section className={[styles.section, styles.section_business].join(" ")}>
        <div className={styles.section_container}>
          <div
            className={[styles.section_tag, styles.section_tag_business].join(
              " ",
            )}
          >
            <Store size={18} />
            <span>Para comerciantes</span>
          </div>
          <h2 className={styles.section_title}>¿Tenés un negocio de comida?</h2>
          <p className={styles.section_desc}>
            Registrate gratis y aparecé en el directorio del pueblo. Tus vecinos
            te encuentran y te piden directo.
          </p>

          <div className={styles.steps_grid}>
            <div className={styles.step_card}>
              <div className={styles.step_number}>1</div>
              <div className={`${styles.step_icon_wrap} ${styles.icon_bg_alt}`}>
                <Store
                  size={28}
                  className={`${styles.step_icon} ${styles.icon_alt}`}
                />
              </div>
              <h3 className={styles.step_title}>Registrá tu comercio</h3>
              <p className={styles.step_text}>
                Completá tus datos en un formulario simple: nombre, dirección,
                horarios, categoría. No necesitas experiencia ni herramientas
                raras.
              </p>
            </div>

            <div className={styles.step_card}>
              <div className={styles.step_number}>2</div>
              <div
                className={`${styles.step_icon_wrap} ${styles.icon_bg_warning}`}
              >
                <ShoppingBag
                  size={28}
                  className={`${styles.step_icon} ${styles.icon_warning}`}
                />
              </div>
              <h3 className={styles.step_title}>Subí tus productos</h3>
              <p className={styles.step_text}>
                Cargá los productos que ofrecés, con foto si querés, y poneles
                precio. La gente va a ver todo antes de pedirte.
              </p>
            </div>

            <div className={styles.step_card}>
              <div className={styles.step_number}>3</div>
              <div
                className={`${styles.step_icon_wrap} ${styles.icon_bg_success}`}
              >
                <CheckCircle
                  size={28}
                  className={`${styles.step_icon} ${styles.icon_success}`}
                />
              </div>
              <h3 className={styles.step_title}>Recibí pedidos al instante</h3>
              <p className={styles.step_text}>
                Cuando un vecino te pide, te llega una notificación al instante.
                Sin sistemas raros, sin perder tiempo. Respondé y vendé.
              </p>
            </div>
          </div>

          <div className={styles.features_row}>
            <div className={styles.feature}>
              <CheckCircle size={18} className={styles.feature_icon} />
              <span>
                <strong>100% gratis</strong> — sin comisiones ni costos ocultos
              </span>
            </div>
            <div className={styles.feature}>
              <CheckCircle size={18} className={styles.feature_icon} />
              <span>
                <strong>Sin instalaciones</strong> — solo subís tus productos y
                listo
              </span>
            </div>
            <div className={styles.feature}>
              <CheckCircle size={18} className={styles.feature_icon} />
              <span>
                <strong>Lo conoce todo el pueblo</strong> — aparecés en el
                directorio local
              </span>
            </div>
          </div>

          <div className={styles.cta_row}>
            <Link to="/sumar-comercio" className={styles.btn_primary}>
              Sumá tu comercio gratis
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ============ FAQ RÁPIDA ============ */}
      <section className={styles.faq_section}>
        <div className={styles.section_container}>
          <h2 className={styles.section_title}>Preguntas rápidas</h2>
          <div className={styles.faq_grid}>
            <details className={styles.faq_item}>
              <summary className={styles.faq_question}>
                ¿Cuánto me cobran por vender?
                <ChevronRight size={16} className={styles.faq_chevron} />
              </summary>
              <p className={styles.faq_answer}>
                Nada. Cero. Todo Listo es completamente gratuito para los
                comercios locales. No cobramos comisión por pedido ni cuota
                mensual.
              </p>
            </details>
            <details className={styles.faq_item}>
              <summary className={styles.faq_question}>
                ¿Necesito una app o algún sistema?
                <ChevronRight size={16} className={styles.faq_chevron} />
              </summary>
              <p className={styles.faq_answer}>
                No. Solo necesitás un celular con internet. Todo lo que armó el
                cliente te llega al instante. Contestás como siempre y arreglás
                la entrega.
              </p>
            </details>
            <details className={styles.faq_item}>
              <summary className={styles.faq_question}>
                ¿Puedo modificar mis datos después?
                <ChevronRight size={16} className={styles.faq_chevron} />
              </summary>
              <p className={styles.faq_answer}>
                Sí, las veces que quieras. Podés cambiar precios, agregar
                comidas nuevas, subir fotos, actualizar horarios, lo que
                necesités.
              </p>
            </details>
            <details className={styles.faq_item}>
              <summary className={styles.faq_question}>
                ¿Cómo hace la gente para pedirme?
                <ChevronRight size={16} className={styles.faq_chevron} />
              </summary>
              <p className={styles.faq_answer}>
                Entran al directorio, buscan tu comercio, eligen lo que quieren
                y arman el pedido desde la web. Te llega automáticamente al
                toque.
              </p>
            </details>
          </div>
        </div>
      </section>

      {/* ============ CTA FINAL ============ */}
      <section className={styles.final_cta}>
        <div className={styles.final_cta_content}>
          <h2 className={styles.final_cta_title}>Formá parte de tu pueblo</h2>
          <p className={styles.final_cta_text}>
            Sea que quieras comer rico o dar a conocer tu negocio, Todo Listo
            conecta a toda la comunidad.
          </p>
          <div className={styles.final_cta_btns}>
            <Link to="/directorio" className={styles.btn_outline}>
              Pedir ahora
            </Link>
            <Link to="/sumar-comercio" className={styles.btn_solid}>
              Sumar mi comercio
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HowItWorksPage;
