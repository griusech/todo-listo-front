export const STATUS_COLORS: Record<string, string> = {
  pendiente: "#f59e0b",
  en_preparacion: "#0891b2",
  listo: "#10b981",
  entregado: "#6b7280",
};

export const STATUS_LABELS: Record<string, string> = {
  pendiente: "Pendiente",
  en_preparacion: "En preparación",
  listo: "Listo",
  entregado: "Entregado",
};

export const ACTIVE_STATUSES = ["pendiente", "en_preparacion"] as const;
export const HISTORY_STATUSES = ["listo", "entregado"] as const;
