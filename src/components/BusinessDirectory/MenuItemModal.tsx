import { X, Minus, Plus, LogIn } from "lucide-react";
import { Button } from "../ui";
import styles from "./BusinessDirectory.module.css";
import type { MockMenuItem } from "../../data/mockBusinesses";
import { formatPrice } from "./businessDirectory.types";

interface MenuItemModalProps {
  item: MockMenuItem;
  quantity: number;
  isAuthenticated: boolean;
  onClose: () => void;
  onQuantityChange: (qty: number) => void;
  onAdd: () => void;
}

const MenuItemModal = ({
  item,
  quantity,
  isAuthenticated,
  onClose,
  onQuantityChange,
  onAdd,
}: MenuItemModalProps) => (
  <div className={styles.modal_overlay} onClick={onClose}>
    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
      <button className={styles.modal_close} onClick={onClose}>
        <X size={20} />
      </button>

      {item.image && (
        <div className={styles.modal_image_wrap}>
          <img
            src={item.image}
            alt={item.name}
            loading="lazy"
            className={styles.modal_image}
            onLoad={(e) => e.currentTarget.classList.add(styles.loaded)}
          />
        </div>
      )}

      <div className={styles.modal_body}>
        <h3 className={styles.modal_name}>{item.name}</h3>
        {item.description && (
          <p className={styles.modal_desc}>{item.description}</p>
        )}

        <div className={styles.modal_price_row}>
          <span className={styles.modal_price}>{formatPrice(item.price)}</span>
          {item.originalPrice && (
            <span className={styles.modal_original}>
              {formatPrice(item.originalPrice)}
            </span>
          )}
        </div>

        {isAuthenticated ? (
          <>
            <div className={styles.modal_qty_row}>
              <span className={styles.modal_qty_label}>Cantidad</span>
              <div className={styles.modal_qty_control}>
                <button
                  className={styles.modal_qty_btn}
                  onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
                >
                  <Minus size={16} />
                </button>
                <span className={styles.modal_qty_value}>{quantity}</span>
                <button
                  className={styles.modal_qty_btn}
                  onClick={() => onQuantityChange(quantity + 1)}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <Button className={styles.modal_add_btn} onClick={onAdd}>
              Agregar al pedido • {formatPrice(Number(item.price) * quantity)}
            </Button>
          </>
        ) : (
          <div className={styles.modal_login_prompt}>
            <p className={styles.modal_login_text}>
              Iniciá sesión o registrate para pedir
            </p>
            <div className={styles.modal_login_actions}>
              <Button className={styles.modal_login_btn} onClick={onAdd}>
                <LogIn size={18} />
                Iniciar sesión
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  </div>
);

export default MenuItemModal;
