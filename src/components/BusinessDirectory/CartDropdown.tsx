import { memo, useRef, useEffect } from "react";
import { Minus, Plus, Trash2, X, ShoppingCart } from "lucide-react";
import { Button } from "../ui";
import styles from "./BusinessDirectory.module.css";
import type { CartItem } from "./businessDirectory.types";
import { formatPrice } from "./businessDirectory.types";

interface CartDropdownProps {
  cart: CartItem[];
  cartTotal: number;
  minimumOrder: string;
  onUpdateQuantity: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
  onPlaceOrder: () => void;
  onClose: () => void;
}

/* ---- Stable sub-components ---- */

const CartHeader = memo(({ onClose }: { onClose: () => void }) => (
  <div className={styles.cart_header}>
    <div className={styles.cart_header_left}>
      <div className={styles.cart_header_icon}>
        <ShoppingCart size={16} />
      </div>
      <h3>Tu pedido</h3>
    </div>
    <button className={styles.cart_close} onClick={onClose} aria-label="Cerrar carrito">
      <X size={18} />
    </button>
  </div>
));

const CartFooter = memo(
  ({
    cartTotal,
    minimumOrder,
    onPlaceOrder,
  }: {
    cartTotal: number;
    minimumOrder: string;
    onPlaceOrder: () => void;
  }) => {
    const belowMinimum = Number(cartTotal) < Number(minimumOrder);
    return (
      <div className={styles.cart_dropdown_footer}>
        <div className={styles.cart_summary_row}>
          <span>Total</span>
          <span className={styles.cart_summary_total}>
            {formatPrice(cartTotal)}
          </span>
        </div>
        {minimumOrder && belowMinimum && (
          <div className={styles.cart_min_warning}>
            Mínimo: {formatPrice(minimumOrder)}
          </div>
        )}
        <Button
          className={`${styles.order_btn} ${belowMinimum ? styles.order_btn_disabled : ""}`}
          onClick={onPlaceOrder}
          disabled={belowMinimum}
        >
          Pedir
        </Button>
      </div>
    );
  },
);

/* Each row: props primitivos + ref para cantidad. Nunca re-renderiza post-mount. */
const CartItemRow = memo(
  ({
    itemId,
    name,
    price,
    initialQuantity,
    onUpdateQuantity,
    onRemove,
  }: {
    itemId: string;
    name: string;
    price: string;
    initialQuantity: number;
    onUpdateQuantity: (id: string, qty: number) => void;
    onRemove: (id: string) => void;
  }) => {
    const qtyRef = useRef(initialQuantity);
    const qtySpanRef = useRef<HTMLSpanElement>(null);

    /* Sync from prop solo cuando cambia desde afuera (modal add) */
    useEffect(() => {
      qtyRef.current = initialQuantity;
      if (qtySpanRef.current) {
        qtySpanRef.current.textContent = String(initialQuantity);
      }
    }, [initialQuantity]);

    const handleMinus = () => {
      const next = qtyRef.current - 1;
      if (next <= 0) {
        onRemove(itemId);
        return;
      }
      qtyRef.current = next;
      if (qtySpanRef.current) qtySpanRef.current.textContent = String(next);
      onUpdateQuantity(itemId, next);
    };

    const handlePlus = () => {
      const next = qtyRef.current + 1;
      qtyRef.current = next;
      if (qtySpanRef.current) qtySpanRef.current.textContent = String(next);
      onUpdateQuantity(itemId, next);
    };

    return (
      <div className={styles.cart_dropdown_item}>
        <div className={styles.cart_item_info}>
          <strong>{name}</strong>
          <span className={styles.cart_item_price}>{formatPrice(price)}</span>
        </div>
        <div className={styles.cart_item_actions}>
          <div className={styles.qty_control}>
            <button onClick={handleMinus}>
              <Minus size={14} />
            </button>
            <span ref={qtySpanRef}>{initialQuantity}</span>
            <button onClick={handlePlus}>
              <Plus size={14} />
            </button>
          </div>
          <button className={styles.cart_remove} onClick={() => onRemove(itemId)}>
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    );
  },
  (prev, next) =>
    prev.itemId === next.itemId &&
    prev.onUpdateQuantity === next.onUpdateQuantity &&
    prev.onRemove === next.onRemove,
);

/* ---- CartDropdown container ---- */

const CartDropdown = ({
  cart,
  cartTotal,
  minimumOrder,
  onUpdateQuantity,
  onRemove,
  onPlaceOrder,
  onClose,
}: CartDropdownProps) => (
  <div className={styles.cart_dropdown}>
    <CartHeader onClose={onClose} />
    <div className={styles.cart_dropdown_items}>
      {cart.map((c) => (
        <CartItemRow
          key={c.item.id}
          itemId={c.item.id}
          name={c.item.name}
          price={c.item.price}
          initialQuantity={c.quantity}
          onUpdateQuantity={onUpdateQuantity}
          onRemove={onRemove}
        />
      ))}
    </div>
    <CartFooter
      cartTotal={cartTotal}
      minimumOrder={minimumOrder}
      onPlaceOrder={onPlaceOrder}
    />
  </div>
);

export default CartDropdown;
