import type { MockBusiness, MockMenuItem } from "../../data/mockBusinesses";

/* ===========================================
   API types
   =========================================== */

export interface BusinessFromAPI {
  id: string;
  slug?: string;
  name: string;
  phone: string;
  address: string;
  neighborhood: string;
  category: string;
  categories?: string[];
  description: string;
  open_time: string;
  close_time: string;
  estimated_time_min: number;
  estimated_time_max: number;
  minimum_order: string;
  delivery_days: string[];
  delivery_modes: string[];
  menu_items: {
    id: string;
    name: string;
    description: string;
    price: string;
    image?: string;
    featured?: boolean;
    originalPrice?: string;
    badge?: string;
  }[];
  image?: string;
  banner?: string;
  has_mp?: boolean;
}

export interface CartItem {
  item: MockMenuItem;
  quantity: number;
}

/* ===========================================
   Category metadata
   =========================================== */

export interface CategoryMeta {
  value: string;
  label: string;
  emoji: string;
  gradient: string;
  image: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    value: "parrilla",
    label: "Parrilla",
    emoji: "🥩",
    gradient: "linear-gradient(135deg, #e74c3c, #c0392b)",
    image:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=120&h=120&fit=crop",
  },
  {
    value: "tacos",
    label: "Tacos",
    emoji: "🌮",
    gradient: "linear-gradient(135deg, #8e44ad, #7d3c98)",
    image:
      "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=120&h=120&fit=crop",
  },
  {
    value: "pizzas",
    label: "Pizzas",
    emoji: "🍕",
    gradient: "linear-gradient(135deg, #e74c3c, #c0392b)",
    image:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=120&h=120&fit=crop",
  },
  {
    value: "empanadas",
    label: "Empanadas",
    emoji: "🥟",
    gradient: "linear-gradient(135deg, #f39c12, #d68910)",
    image:
      "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=120&h=120&fit=crop",
  },
  {
    value: "pollos",
    label: "Pollos",
    emoji: "🍗",
    gradient: "linear-gradient(135deg, #e67e22, #d35400)",
    image:
      "https://images.unsplash.com/photo-1598514983318-2f64f8f4796c?w=120&h=120&fit=crop",
  },
  {
    value: "hamburguesas",
    label: "Hamburguesas",
    emoji: "🍔",
    gradient: "linear-gradient(135deg, #8e44ad, #7d3c98)",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=120&h=120&fit=crop",
  },
  {
    value: "helados",
    label: "Helados",
    emoji: "🍦",
    gradient: "linear-gradient(135deg, #3498db, #2980b9)",
    image:
      "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=120&h=120&fit=crop",
  },
  {
    value: "sushi",
    label: "Sushi",
    emoji: "🍣",
    gradient: "linear-gradient(135deg, #1abc9c, #16a085)",
    image:
      "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=120&h=120&fit=crop",
  },
  {
    value: "pastas",
    label: "Pastas",
    emoji: "🍝",
    gradient: "linear-gradient(135deg, #e74c3c, #c0392b)",
    image:
      "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=120&h=120&fit=crop",
  },
  {
    value: "facturas",
    label: "Panadería",
    emoji: "🥐",
    gradient: "linear-gradient(135deg, #f39c12, #e67e22)",
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=120&h=120&fit=crop",
  },
  {
    value: "sandwiches",
    label: "Sándwiches",
    emoji: "🥪",
    gradient: "linear-gradient(135deg, #2ecc71, #27ae60)",
    image:
      "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=120&h=120&fit=crop",
  },
  {
    value: "comida_saludable",
    label: "Saludable",
    emoji: "🥗",
    gradient: "linear-gradient(135deg, #27ae60, #1e8449)",
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=120&h=120&fit=crop",
  },
  {
    value: "bebidas",
    label: "Bebidas",
    emoji: "🥤",
    gradient: "linear-gradient(135deg, #3498db, #2e86c1)",
    image:
      "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=120&h=120&fit=crop",
  },
  {
    value: "otros",
    label: "Otros",
    emoji: "🍽️",
    gradient: "linear-gradient(135deg, #95a5a6, #7f8c8d)",
    image:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=120&h=120&fit=crop",
  },
];

/* ===========================================
   Default banners por categoría (Unsplash)
   =========================================== */

export const CATEGORY_BANNERS: Record<string, string> = {
  pizzas:
    "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&h=300&fit=crop",
  empanadas:
    "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=800&h=300&fit=crop",
  pollos:
    "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=800&h=300&fit=crop",
  hamburguesas:
    "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&h=300&fit=crop",
  helados:
    "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=800&h=300&fit=crop",
  sushi:
    "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&h=300&fit=crop",
  pastas:
    "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800&h=300&fit=crop",
  facturas:
    "https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=800&h=300&fit=crop",
  sandwiches:
    "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=800&h=300&fit=crop",
  comida_saludable:
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&h=300&fit=crop",
  bebidas:
    "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=800&h=300&fit=crop",
  panaderia:
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&h=300&fit=crop",
  parrilla:
    "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&h=300&fit=crop",
  tacos:
    "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=800&h=300&fit=crop",
  otros:
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=300&fit=crop",
};

/* ===========================================
   Helpers
   =========================================== */

export const getCategoryMeta = (category: string): CategoryMeta =>
  CATEGORIES.find((c) => c.value === category) ||
  CATEGORIES[CATEGORIES.length - 1];

export const isBusinessOpen = (
  openTime: string,
  closeTime: string,
): boolean => {
  const now = new Date();
  const currentTime = now.getHours() * 60 + now.getMinutes();
  const [openHour, openMin] = openTime.split(":").map(Number);
  const [closeHour, closeMin] = closeTime.split(":").map(Number);
  const openMinutes = openHour * 60 + openMin;
  const closeMinutes = closeHour * 60 + closeMin;
  return closeMinutes > openMinutes
    ? currentTime >= openMinutes && currentTime < closeMinutes
    : currentTime >= openMinutes || currentTime < closeMinutes;
};

export function toMockBusiness(b: BusinessFromAPI): MockBusiness {
  return {
    id: b.id,
    slug: b.slug || "",
    name: b.name,
    owner: "",
    phone: b.phone,
    whatsapp: b.phone,
    address: b.address,
    neighborhood: b.neighborhood,
    categories: b.categories || [],
    description: b.description,
    openTime: b.open_time,
    closeTime: b.close_time,
    estimatedTimeMin: b.estimated_time_min,
    estimatedTimeMax: b.estimated_time_max,
    deliveryModes: b.delivery_modes || ['retiro'],
    minimumOrder: b.minimum_order,
    deliveryDays: b.delivery_days,
    image: b.image,
    banner: b.banner,
    has_mp: b.has_mp || false,
    menu: (b.menu_items || []).map((item, i) => ({
      ...item,
      id: `${b.id}-menu-${i}`,
    })),
    rating: 0,
    reviews: 0,
  };
}

export const formatPrice = (price: string | number): string =>
  `$${Number(price).toLocaleString("es-AR")}`;
