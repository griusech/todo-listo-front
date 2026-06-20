import { X, Clock, MapPin, CheckCircle, ShoppingCart } from "lucide-react";
import styles from "./BusinessDirectory.module.css";
import type { MockBusiness, MockMenuItem } from "../../data/mockBusinesses";
import type { CartItem } from "./businessDirectory.types";
import {
  CATEGORY_BANNERS,
  getCategoryMeta,
  isBusinessOpen,
  formatPrice,
} from "./businessDirectory.types";
import CartDropdown from "./CartDropdown";
import MenuItemModal from "./MenuItemModal";
import FeaturedSection from "./FeaturedSection";
import MenuGrid from "./MenuGrid";
import { sanitizeCssUrl } from "@/helpers/sanitizeCssUrl";

interface BusinessDetailProps {
  business: MockBusiness;
  cart: CartItem[];
  cartTotal: number;
  showCart: boolean;
  selectedMenuItem: MockMenuItem | null;
  modalQty: number;
  onClose: () => void;
  onOpenItem: (item: MockMenuItem) => void;
  onCloseItem: () => void;
  onQuantityChange: (qty: number) => void;
  isAuthenticated: boolean;
  onAddFromModal: () => void;
  onToggleCart: () => void;
  onUpdateQuantity: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
  onPlaceOrder: () => void;
}

const BusinessDetail = ({
  business,
  cart,
  cartTotal,
  showCart,
  selectedMenuItem,
  modalQty,
  onClose,
  onOpenItem,
  onCloseItem,
  onQuantityChange,
  isAuthenticated,
  onAddFromModal,
  onToggleCart,
  onUpdateQuantity,
  onRemove,
  onPlaceOrder,
}: BusinessDetailProps) => {
  const cat = getCategoryMeta(business.categories[0] || 'otros');
  const open = isBusinessOpen(business.openTime, business.closeTime);
  const coverSrc = business.banner || business.image || CATEGORY_BANNERS[business.categories[0] || 'otros'];
  const safeCoverUrl = sanitizeCssUrl(coverSrc);

  return (
    <div className={styles.detail_overlay}>
      <div className={styles.detail_container}>
        {/* Header */}
        <div
          className={styles.detail_header}
          style={
            safeCoverUrl
              ? {
                  background: `linear-gradient(rgba(0,0,0,0.25), rgba(0,0,0,0.25)), url(${safeCoverUrl}) center/cover`,
                }
              : { background: cat.gradient }
          }
        >
          <button className={styles.detail_back} onClick={onClose}>
            <X size={20} />
          </button>
          {open ? (
            <span className={styles.detail_status_open}>
              <CheckCircle size={12} /> Abierto
            </span>
          ) : (
            <span className={styles.detail_status_closed}>Cerrado</span>
          )}
        </div>

        {/* Business Info */}
        <div className={styles.detail_info}>
          <h1 className={styles.detail_name}>{business.name}</h1>
          {business.description && (
            <p className={styles.detail_desc}>{business.description}</p>
          )}
          <div className={styles.detail_meta_row}>
            <div className={styles.detail_meta_item}>
              <Clock size={14} />
              <span>
                {business.estimatedTimeMin}-{business.estimatedTimeMax} min
              </span>
            </div>
            <div className={styles.detail_meta_item}>
              <MapPin size={14} />
              <span>{business.address}</span>
            </div>
          </div>
          {business.minimumOrder && (
            <div className={styles.detail_min_order}>
              Pedido mínimo:{" "}
              <strong>{formatPrice(business.minimumOrder)}</strong>
            </div>
          )}
        </div>

        {/* Closed notice */}
        {!open && (
          <div className={styles.closed_notice}>
            Este comercio está cerrado ahora. Podés ver el menú y volver cuando
            abra para hacer tu pedido.
          </div>
        )}

        {/* Featured items */}
        <FeaturedSection
          items={business.menu}
          category={business.categories[0] || 'otros'}
          isOpen={open}
          onOpenItem={onOpenItem}
        />

        {/* Full Menu */}
        <MenuGrid menu={business.menu} isOpen={open} onOpenItem={onOpenItem} />

        {/* Cart bar */}
        {open && cart.length > 0 && (
          <div className={styles.cart_bar}>
            <button className={styles.cart_bar_btn} onClick={onToggleCart}>
              <ShoppingCart size={18} />
              <span>
                {cart.length} item{cart.length !== 1 && "s"}
              </span>
              <span className={styles.cart_bar_total}>
                {formatPrice(cartTotal)}
              </span>
            </button>

            {showCart && (
              <CartDropdown
                cart={cart}
                cartTotal={cartTotal}
                minimumOrder={business.minimumOrder}
                onUpdateQuantity={onUpdateQuantity}
                onRemove={onRemove}
                onPlaceOrder={onPlaceOrder}
                onClose={onToggleCart}
              />
            )}
          </div>
        )}

        {/* Item modal */}
        {selectedMenuItem && (
          <MenuItemModal
            item={selectedMenuItem}
            quantity={modalQty}
            isAuthenticated={isAuthenticated}
            onClose={onCloseItem}
            onQuantityChange={onQuantityChange}
            onAdd={onAddFromModal}
          />
        )}
      </div>
    </div>
  );
};

export default BusinessDetail;
