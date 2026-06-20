import { api } from '../api';
import type { OnboardingData } from '../types';

export async function loadOnboardingData(slug: string): Promise<OnboardingData> {
  const business = await api.getBusiness(slug);

  return {
    businessInfo: {
      name: business.name,
      ownerName: business.owner_name,
      phone: business.phone,
      address: business.address,
      neighborhood: business.neighborhood || '',
      categories: business.categories || [],
      description: business.description || '',
      image: business.image || '',
      banner: business.banner || '',
    },
    deliverySettings: {
      deliveryModes: business.delivery_modes || ['retiro'],
      openTime: business.open_time,
      closeTime: business.close_time,
      estimatedTimeMin: business.estimated_time_min,
      estimatedTimeMax: business.estimated_time_max,
      minimumOrder: business.minimum_order || '',
      deliveryDays: business.delivery_days || [],
    },
      accountSetup: {
        email: '',
        password: '',
        confirmPassword: '',
        name: '',
        surname: '',
      },
      menuPreview: {
        items: (business.menu_items || []).map(
        (item: {
          id?: string;
          name: string;
          description?: string;
          price: string | number;
          image?: string;
          featured?: boolean;
          originalPrice?: string;
          badge?: string;
        }) => ({
          id: item.id || crypto.randomUUID(),
          name: item.name,
          description: item.description || '',
          price: String(item.price),
          image: item.image || '',
          featured: !!item.featured,
          originalPrice: item.originalPrice || '',
          badge: item.badge || '',
        }),
      ),
    },
  };
}
