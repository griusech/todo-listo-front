import { memo } from "react";
import { X } from "lucide-react";
import { Button } from "../../ui";
import styles from "./ResultsInfo.module.css";

export const ResultsInfo = memo(({
  count,
  hasFilter,
  onClear,
}: {
  count: number;
  hasFilter: boolean;
  onClear: () => void;
}) => (
  <div className={styles.bar}>
    <span className={styles.count}>
      {count === 0
        ? "Sin resultados"
        : `${count} comercio${count !== 1 ? "s" : ""}`}
    </span>
    {hasFilter && (
      <Button variant="ghost" size="sm" className={styles.clear} onClick={onClear}>
        <X size={14} className={styles.clear_icon} />
        Limpiar filtro
      </Button>
    )}
  </div>
));
