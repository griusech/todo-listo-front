import { useState } from 'react';
import { api } from '../api';
import type { OnboardingData } from '../types';

const TIMEOUT_MS = 15000;

export function useConfirmationSubmit(
  token: string | null,
  onComplete: () => void,
  editBusinessId?: string | null,
  isAuth?: boolean,
) {
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [doneBusinessId, setDoneBusinessId] = useState<string | null>(null);
  const [doneSlug, setDoneSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isEdit = !!editBusinessId;

  const buildPayload = (data: OnboardingData) => {
    // ownerName ya no tiene input propio; se arma desde accountSetup si existe
    const ownerName = data.businessInfo.ownerName?.trim() ||
      [data.accountSetup.name, data.accountSetup.surname].filter(Boolean).join(' ');

    return {
      name: data.businessInfo.name,
      ownerName,
      phone: data.businessInfo.phone,
      address: data.businessInfo.address,
      neighborhood: data.businessInfo.neighborhood,
      categories: data.businessInfo.categories,
      description: data.businessInfo.description,
      openTime: data.deliverySettings.openTime,
      closeTime: data.deliverySettings.closeTime,
      estimatedTimeMin: data.deliverySettings.estimatedTimeMin,
      estimatedTimeMax: data.deliverySettings.estimatedTimeMax,
      minimumOrder: data.deliverySettings.minimumOrder,
      deliveryDays: data.deliverySettings.deliveryDays,
      deliveryModes: data.deliverySettings.deliveryModes,
      menuItems: data.menuPreview.items,
      image: data.businessInfo.image,
      banner: data.businessInfo.banner,
    };
  };

  const handleSubmit = async (data: OnboardingData) => {
    setSubmitting(true);
    setError(null);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      let result: { ok: boolean; error?: string; slug?: string };

      if (isEdit) {
        // buildPayload ya incluye el DNI del formulario; con sesión no hace falta pisarlo
        result = await api.updateBusiness(
          editBusinessId!,
          buildPayload(data),
          controller.signal,
        );
      } else if (isAuth) {
        result = await api.registerBusinessFromSession(buildPayload(data), controller.signal);
      } else {
        if (!token) {
          setError('No hay un link de invitación válido. Empezá de nuevo con el link que te pasaron.');
          clearTimeout(timeout);
          setSubmitting(false);
          return;
        }
        // Incluir credenciales de la cuenta en el payload (invite flow)
        // NOTA: name viene de buildPayload (businessInfo.name), NO se pisa con accountSetup.name
        const payload = {
          ...buildPayload(data),
          email: data.accountSetup.email,
          password: data.accountSetup.password,
          ownerFirstName: data.accountSetup.name,
          surname: data.accountSetup.surname,
        };
        result = await api.register(token, payload, controller.signal);
      }

      clearTimeout(timeout);
      setSubmitting(false);

      if (result.ok) {
        setDone(true);
        if (result.slug) {
          setDoneSlug(result.slug);
        }
        if (!isEdit) {
          const regResult = result as { ok: boolean; businessId?: string };
          if (regResult.businessId) {
            setDoneBusinessId(regResult.businessId);
          }
        }
      } else {
        setError(result.error || (isEdit ? 'Error al actualizar. Probá de nuevo.' : 'Error al registrar el comercio. Probá de nuevo.'));
      }
    } catch (err) {
      clearTimeout(timeout);
      setSubmitting(false);
      if ((err as Error)?.name === 'AbortError') {
        setError('El servidor no respondió. Probá de nuevo o contactá al administrador.');
      } else {
        setError('Error de conexión. Probá de nuevo.');
      }
    }
  };

  return { submitting, done, doneBusinessId, doneSlug, error, isEdit, handleSubmit } as const;
}
