import { Link } from "react-router-dom";
import styles from "./ContactForAccessPage.module.css";
import { MessageCircle, Mail, ArrowLeft, Store } from "lucide-react";

const ContactForAccessPage = () => {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.icon_wrap}>
          <Store size={36} />
        </div>

        <h1 className={styles.title}>Sumá tu comercio a Todo Listo</h1>

        <p className={styles.desc}>
          Por ahora el registro está disponible por invitación. Si querés
          agregar tu negocio, comunicate con nosotros y te damos acceso:
        </p>

        <div className={styles.contact_row}>
          <a
            href="https://wa.me/543534289565?text=Hola!%20Quiero%20sumar%20mi%20comercio%20a%20Todo%20Listo"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.contact_btn}
          >
            <MessageCircle size={22} />
            <span>Escribinos por WhatsApp</span>
          </a>

          <a
            href="mailto:griusech89@gmail.com?subject=Quiero%20sumar%20mi%20comercio%20a%20Todo%20Listo"
            className={styles.contact_btn}
          >
            <Mail size={22} />
            <span>Mandanos un mail</span>
          </a>
        </div>

        <Link to="/" className={styles.back_link}>
          <ArrowLeft size={16} />
          Volver al inicio
        </Link>
      </div>
    </div>
  );
};

export default ContactForAccessPage;
