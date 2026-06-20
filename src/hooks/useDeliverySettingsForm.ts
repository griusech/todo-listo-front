import { useState } from 'react';
import type { DeliverySettings } from '../types';

export function useDeliverySettingsForm(
  data: DeliverySettings,
  onChange: (data: DeliverySettings) => void,
  onNext: () => void,
) {
  const [errors, setErrors] = useState<Partial<Record<keyof DeliverySettings, string>>>({});

  const update = <K extends keyof DeliverySettings>(field: K, value: DeliverySettings[K]) => {
    onChange({ ...data, [field]: value });
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const toggleDay = (day: string) => {
    const current = data.deliveryDays;
    const updated = current.includes(day)
      ? current.filter(d => d !== day)
      : [...current, day];
    update('deliveryDays', updated);
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof DeliverySettings, string>> = {};

    if (data.deliveryModes.length === 0) next.deliveryModes = 'Seleccioná al menos una opción.';
    if (!data.openTime) next.openTime = 'Ingresá la hora de apertura.';
    if (!data.closeTime) next.closeTime = 'Ingresá la hora de cierre.';
    if (data.openTime && data.closeTime && data.closeTime <= data.openTime) {
      next.closeTime = 'La hora de cierre debe ser posterior a la de apertura.';
    }
    if (data.estimatedTimeMax < data.estimatedTimeMin) {
      next.estimatedTimeMax = 'El máximo debe ser mayor o igual al mínimo.';
    }
    if (data.deliveryDays.length === 0) next.deliveryDays = 'Seleccioná al menos un día.';

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) onNext();
  };

  return { errors, update, toggleDay, handleSubmit } as const;
}
