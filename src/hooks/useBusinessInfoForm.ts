import { useState } from 'react';
import type { BusinessInfo, BusinessCategory } from '../types';

const PHONE_REGEX = /^\+?[\d\s\-()]{7,20}$/;

export function useBusinessInfoForm(
  data: BusinessInfo,
  onChange: (data: BusinessInfo) => void,
  onNext: () => void,
) {
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});

  const update = (field: keyof BusinessInfo, value: string) => {
    onChange({ ...data, [field]: value });
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const toggleCategory = (cat: BusinessCategory) => {
    const next = data.categories.includes(cat)
      ? data.categories.filter(c => c !== cat)
      : [...data.categories, cat];
    onChange({ ...data, categories: next });
    if (errors.categories) {
      setErrors(prev => ({ ...prev, categories: '' }));
    }
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};

    if (!data.name.trim()) next.name = 'El nombre del comercio es obligatorio.';
    // ownerName se obtiene de StepAccountSetup (flujo con token) o se pasa vacío
    if (!data.phone.trim()) {
      next.phone = 'El teléfono es obligatorio.';
    } else if (!PHONE_REGEX.test(data.phone.trim())) {
      next.phone = 'Ingresá un número válido.';
    }
    if (!data.address.trim()) next.address = 'La dirección es obligatoria.';
    if (data.categories.length === 0) next.categories = 'Seleccioná al menos una categoría.';

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) onNext();
  };

  return { errors, update, toggleCategory, handleSubmit } as const;
}
