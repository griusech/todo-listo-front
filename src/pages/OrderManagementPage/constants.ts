import { Clock, ChefHat, CheckCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface ColumnDef {
  key: string;
  label: string;
  icon: LucideIcon;
  color: string;
  bg: string;
}

export const COLUMNS: readonly ColumnDef[] = [
  {
    key: "pendiente",
    label: "Pendientes",
    icon: Clock,
    color: "#f59e0b",
    bg: "#fffbeb",
  },
  {
    key: "en_preparacion",
    label: "En preparación",
    icon: ChefHat,
    color: "#0891b2",
    bg: "#ecfeff",
  },
  {
    key: "listo",
    label: "Listos",
    icon: CheckCircle,
    color: "#10b981",
    bg: "#f0fdf4",
  },
];

export const STATUS_LABELS: Record<string, string> = {
  pendiente: "Pendiente",
  en_preparacion: "En preparación",
  listo: "Listo",
  entregado: "Entregado",
};

export const NEXT_STATUS: Record<string, string> = {
  pendiente: "en_preparacion",
  en_preparacion: "listo",
  listo: "entregado",
};

export const PREV_STATUS: Record<string, string> = {
  en_preparacion: "pendiente",
  listo: "en_preparacion",
};
