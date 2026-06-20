export type BusinessCategory =
  | 'pizzas'
  | 'empanadas'
  | 'pollos'
  | 'hamburguesas'
  | 'helados'
  | 'sushi'
  | 'pastas'
  | 'facturas'
  | 'sandwiches'
  | 'comida_saludable'
  | 'bebidas'
  | 'parrilla'
  | 'tacos'
  | 'panaderia'
  | 'otros';

export interface BusinessInfo {
  name: string;
  ownerName: string;
  phone: string;
  address: string;
  neighborhood: string;
  categories: BusinessCategory[];
  description: string;
  image?: string;
  banner?: string;
}

export interface DeliverySettings {
  deliveryModes: string[];
  openTime: string;
  closeTime: string;
  estimatedTimeMin: number;
  estimatedTimeMax: number;
  minimumOrder: string;
  deliveryDays: string[];
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: string;
  image?: string;
  featured?: boolean;
  originalPrice?: string;
  badge?: string;
}

export interface MenuPreview {
  items: MenuItem[];
}

export interface AccountSetupData {
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
  surname: string;
}

export interface OnboardingData {
  businessInfo: BusinessInfo;
  deliverySettings: DeliverySettings;
  menuPreview: MenuPreview;
  accountSetup: AccountSetupData;
}

export interface RegistrationPrefill {
  businessName: string;
  ownerName: string;
  email: string;
  phone: string;
  address?: string;
  neighborhood?: string;
  /** JSON string de categorías, ej: '["pizzas","empanadas"]' */
  category?: string;
}

export type StepId = 1 | 2 | 3 | 4 | 5;

export interface Step {
  id: StepId;
  label: string;
  shortLabel: string;
}
