import { memo } from "react";
import styles from "./BusinessDirectory.module.css";
import type { MockMenuItem } from "../../data/mockBusinesses";
import { formatPrice } from "./businessDirectory.types";

interface MenuGridProps {
  menu: MockMenuItem[];
  isOpen: boolean;
  onOpenItem: (item: MockMenuItem) => void;
}

const MenuGrid = ({ menu, isOpen, onOpenItem }: MenuGridProps) => {
  if (menu.length === 0) return null;

  return (
    <div className={styles.detail_menu}>
      <h2 className={styles.detail_menu_title}>
        Menú ({menu.length} producto{menu.length !== 1 ? "s" : ""})
      </h2>
      <div className={styles.detail_menu_grid}>
        {menu.map((item) => {
          const menuItem = item as MockMenuItem;
          return (
            <div
              key={item.id}
              className={`${styles.detail_menu_card} ${isOpen ? styles.detail_menu_card_clickable : ""}`}
              onClick={() => isOpen && onOpenItem(menuItem)}
            >
              <div className={styles.detail_card_content}>
                {menuItem.badge && (
                  <span className={styles.detail_card_badge}>
                    {menuItem.badge}
                  </span>
                )}
                <h3 className={styles.detail_card_name}>{item.name}</h3>
                {item.description && (
                  <p className={styles.detail_card_desc}>
                    {item.description}
                  </p>
                )}
                <div className={styles.detail_card_footer}>
                  <div className={styles.detail_card_prices}>
                    <span className={styles.detail_card_price}>
                      {formatPrice(item.price)}
                    </span>
                    {menuItem.originalPrice && (
                      <span className={styles.detail_card_original}>
                        {formatPrice(menuItem.originalPrice)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              {menuItem.image && (
                <div className={styles.detail_card_image_wrap}>
                  <img
                    src={menuItem.image}
                    alt={item.name}
                    loading="lazy"
                    className={styles.detail_card_image}
                    onLoad={(e) => e.currentTarget.classList.add(styles.loaded)}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default memo(MenuGrid);
