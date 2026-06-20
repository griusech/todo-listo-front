import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import type { RegistrationPrefill } from '../types';

interface UseInviteTokenResult {
  token: string | null;
  tokenError: string | null;
  isValidating: boolean;
  prefill: RegistrationPrefill | null;
}

export function useInviteToken(): UseInviteTokenResult {
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState<string | null>(null);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(true);
  const [prefill, setPrefill] = useState<RegistrationPrefill | null>(null);

  useEffect(() => {
    const t = searchParams.get('token');

    if (!t) {
      setIsValidating(false);
      return;
    }

    api.validateInvite(t).then(result => {
      if (result.valid) {
        setToken(t);
        setPrefill(result.prefill || null);
      } else {
        setTokenError(result.error || 'Link inválido o expirado');
      }
      setIsValidating(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { token, tokenError, isValidating, prefill };
}
