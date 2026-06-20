import { useState } from "react";
import styles from "./StepAccountSetup.module.css";
import { Mail, Lock, User, ArrowRight } from "lucide-react";
import { Button, Input } from "../../ui";
import type { AccountSetupData } from "../../../types";

interface StepAccountSetupProps {
  data: AccountSetupData;
  onChange: (data: AccountSetupData) => void;
  onNext: () => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

const StepAccountSetup = ({ data, onChange, onNext }: StepAccountSetupProps) => {
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  const update = (field: keyof AccountSetupData, value: string) => {
    onChange({ ...data, [field]: value });
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};

    if (!data.email.trim()) {
      next.email = 'El email es obligatorio.';
    } else if (!EMAIL_REGEX.test(data.email.trim())) {
      next.email = 'Ingresá un email válido.';
    }

    if (!data.password) {
      next.password = 'La contraseña es obligatoria.';
    } else if (!PASSWORD_REGEX.test(data.password)) {
      next.password = 'Mínimo 8 caracteres, con mayúscula, minúscula y un número.';
    }

    if (!data.confirmPassword) {
      next.confirmPassword = 'Repetí la contraseña.';
    } else if (data.password !== data.confirmPassword) {
      next.confirmPassword = 'Las contraseñas no coinciden.';
    }

    if (!data.name.trim()) {
      next.name = 'El nombre es obligatorio.';
    } else if (data.name.trim().length > 100) {
      next.name = 'El nombre no puede tener más de 100 caracteres.';
    }

    if (!data.surname.trim()) {
      next.surname = 'El apellido es obligatorio.';
    } else if (data.surname.trim().length > 100) {
      next.surname = 'El apellido no puede tener más de 100 caracteres.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    // Pequeño delay para feedback visual
    await new Promise(r => setTimeout(r, 100));
    setSubmitting(false);
    onNext();
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.header}>
        <div className={styles.header_icon}>
          <Mail size={24} />
        </div>
        <div>
          <h2 className={styles.title}>Creá tu cuenta</h2>
          <p className={styles.subtitle}>
            Ingresá tus datos para crear la cuenta de tu comercio.
          </p>
        </div>
      </div>

      <div className={styles.grid}>
        <Input
          id="account-email"
          label="Email"
          icon={<Mail size={15} />}
          required
          type="email"
          placeholder="Ej: carlos@ejemplo.com"
          value={data.email}
          onChange={(e) => update("email", e.target.value)}
          error={errors.email}
        />

        <Input
          id="account-password"
          label="Contraseña"
          icon={<Lock size={15} />}
          required
          type="password"
          placeholder="Mín. 8 caracteres"
          value={data.password}
          onChange={(e) => update("password", e.target.value)}
          error={errors.password}
          hint="Al menos 8 caracteres, mayúscula, minúscula y un número."
        />

        <Input
          id="account-confirm-password"
          label="Repetir contraseña"
          icon={<Lock size={15} />}
          required
          type="password"
          placeholder="Repetí la contraseña"
          value={data.confirmPassword}
          onChange={(e) => update("confirmPassword", e.target.value)}
          error={errors.confirmPassword}
        />

        <Input
          id="account-name"
          label="Nombre"
          icon={<User size={15} />}
          required
          placeholder="Ej: Carlos"
          value={data.name}
          onChange={(e) => update("name", e.target.value)}
          error={errors.name}
        />

        <Input
          id="account-surname"
          label="Apellido"
          icon={<User size={15} />}
          required
          placeholder="Ej: García"
          value={data.surname}
          onChange={(e) => update("surname", e.target.value)}
          error={errors.surname}
        />
      </div>

      <div className={styles.footer}>
        <Button variant="primary" size="lg" type="submit" disabled={submitting}>
          Continuar
          <ArrowRight size={18} />
        </Button>
      </div>
    </form>
  );
};

export default StepAccountSetup;
