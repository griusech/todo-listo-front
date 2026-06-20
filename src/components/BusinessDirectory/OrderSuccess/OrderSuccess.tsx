import styles from "./OrderSuccess.module.css";

export const OrderSuccess = ({ orderNumber }: { orderNumber: string }) => (
  <div className={styles.overlay}>
    <div className={styles.card}>
      <div className={styles.icon}>✓</div>
      <h2>¡Pedido realizado!</h2>
      <p>El comercio se pondrá en contacto a través de WhatsApp en breve.</p>
      <p className={styles.order_number}>Número de pedido: #{orderNumber}</p>
    </div>
  </div>
);
