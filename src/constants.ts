import type { OnboardingData, Step, BusinessCategory } from './types';

export const CATEGORIES: { value: BusinessCategory; label: string; icon: string }[] = [
  { value: 'pizzas', label: 'Pizzas', icon: '🍕' },
  { value: 'empanadas', label: 'Empanadas', icon: '🥟' },
  { value: 'pollos', label: 'Pollos', icon: '🍗' },
  { value: 'hamburguesas', label: 'Hamburguesas', icon: '🍔' },
  { value: 'helados', label: 'Helados', icon: '🍦' },
  { value: 'sushi', label: 'Sushi', icon: '🍣' },
  { value: 'pastas', label: 'Pastas', icon: '🍝' },
  { value: 'facturas', label: 'Facturas / Panadería', icon: '🥐' },
  { value: 'sandwiches', label: 'Sándwiches', icon: '🥪' },
  { value: 'comida_saludable', label: 'Comida Saludable', icon: '🥗' },
  { value: 'bebidas', label: 'Bebidas', icon: '🥤' },
  { value: 'parrilla', label: 'Parrilla', icon: '🥩' },
  { value: 'tacos', label: 'Tacos', icon: '🌮' },
  { value: 'panaderia', label: 'Panadería', icon: '🥖' },
  { value: 'otros', label: 'Otros', icon: '🍽️' },
];

export const DELIVERY_DAYS = [
  { value: 'lunes', label: 'Lun' },
  { value: 'martes', label: 'Mar' },
  { value: 'miercoles', label: 'Mie' },
  { value: 'jueves', label: 'Jue' },
  { value: 'viernes', label: 'Vie' },
  { value: 'sabado', label: 'Sab' },
  { value: 'domingo', label: 'Dom' },
] as const;

export const STEPS: Step[] = [
  { id: 1, label: 'Información', shortLabel: 'Info' },
  { id: 2, label: 'Delivery', shortLabel: 'Env' },
  { id: 3, label: 'Menú', shortLabel: 'Menú' },
  { id: 4, label: 'Confirmación', shortLabel: 'OK' },
];

export const STEPS_WITH_ACCOUNT: Step[] = [
  { id: 1, label: 'Cuenta', shortLabel: 'Cuenta' },
  { id: 2, label: 'Información', shortLabel: 'Info' },
  { id: 3, label: 'Delivery', shortLabel: 'Env' },
  { id: 4, label: 'Menú', shortLabel: 'Menú' },
  { id: 5, label: 'Confirmación', shortLabel: 'OK' },
];

export const INITIAL_DATA: OnboardingData = {
  businessInfo: {
    name: '',
    ownerName: '',
    phone: '',
    address: '',
    neighborhood: '',
    categories: [],
    description: '',
  },
  deliverySettings: {
    deliveryModes: [],
    openTime: '09:00',
    closeTime: '22:00',
    estimatedTimeMin: 30,
    estimatedTimeMax: 45,
    minimumOrder: '',
    deliveryDays: [],
  },
  menuPreview: {
    items: [],
  },
  accountSetup: {
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    surname: '',
  },
};
