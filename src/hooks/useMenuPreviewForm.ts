import { useState, useEffect, useRef } from 'react';
import type { MenuPreview, MenuItem } from '../types';

const generateId = (): string => {
  try {
    return crypto.randomUUID();
  } catch {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }
};

export const createItem = (): MenuItem => ({
  id: generateId(),
  name: '',
  description: '',
  price: '',
  image: '',
  featured: false,
  originalPrice: '',
  badge: '',
});

type MenuErrors = Record<string, Partial<Record<keyof MenuItem, string>>>;

export function useMenuPreviewForm(
  initialData: MenuPreview,
  onChange: (data: MenuPreview) => void,
  onNext: () => void,
) {
  const [items, setItems] = useState<MenuItem[]>(() => initialData.items || []);
  const [errors, setErrors] = useState<MenuErrors>({});
  const [formError, setFormError] = useState('');

  /* Ref para sync al desmontar sin stale closure */
  const itemsRef = useRef(items);
  itemsRef.current = items;

  /* Sync al padre cuando el componente se desmonta (ej: volver atrás en el wizard) */
  useEffect(() => {
    return () => onChange({ items: itemsRef.current });
  }, []);

  const addItem = () => {
    setItems(prev => [...prev, createItem()]);
    setFormError('');
  };

  const removeItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
    setErrors(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const updateItem = (id: string, field: keyof MenuItem, value: string | boolean) => {
    setItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    );
    if (errors[id]?.[field]) {
      setErrors(prev => ({
        ...prev,
        [id]: { ...prev[id], [field]: '' },
      }));
    }
  };

  const validate = (itemsToValidate: MenuItem[]): boolean => {
    let valid = true;
    const next: MenuErrors = {};

    for (const item of itemsToValidate) {
      const itemErrors: Partial<Record<keyof MenuItem, string>> = {};
      if (!item.name.trim()) {
        itemErrors.name = 'El nombre del producto es obligatorio.';
        valid = false;
      }
      if (!item.price.trim()) {
        itemErrors.price = 'El precio es obligatorio.';
        valid = false;
      }
      if (Object.keys(itemErrors).length > 0) {
        next[item.id] = itemErrors;
      }
    }

    setErrors(next);
    return valid;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (items.length === 0) {
      setFormError('Tenés que agregar al menos 1 producto para continuar.');
      return;
    }

    if (validate(items)) {
      onChange({ items });
      onNext();
    }
  };

  return { items, errors, formError, addItem, removeItem, updateItem, handleSubmit };
}
