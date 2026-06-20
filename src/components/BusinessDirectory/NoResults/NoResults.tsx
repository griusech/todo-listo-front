import { memo } from "react";
import { Button } from "../../ui";
import styles from "./NoResults.module.css";

export const NoResults = memo(({
  hasFilters,
  onClear,
}: {
  hasFilters: boolean;
  onClear: () => void;
}) => (
  <div className={styles.no_results}>
    <p>No encontramos comercios que coincidan con tu búsqueda.</p>
    {hasFilters && (
      <Button variant="ghost" size="sm" className={styles.reset} onClick={onClear}>
        Limpiar filtros
      </Button>
    )}
  </div>
));
