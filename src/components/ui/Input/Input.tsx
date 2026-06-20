import { forwardRef, useId } from 'react';
import styles from './Input.module.css';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      icon,
      iconRight,
      className = '',
      id: externalId,
      required,
      ...rest
    },
    ref,
  ) => {
    const autoId = useId();
    const inputId = externalId || autoId;

    const inputCls = [
      styles.input,
      error ? styles.has_error : '',
      iconRight ? styles.has_icon_right : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={styles.wrapper}>
        {label && (
          <label className={styles.label} htmlFor={inputId}>
            {icon && <span className={styles.icon}>{icon}</span>}
            {label}
            {required && <span className={styles.required}> *</span>}
          </label>
        )}
        <div className={styles.input_wrap}>
          <input ref={ref} id={inputId} className={inputCls} required={required} {...rest} />
          {iconRight && <span className={styles.icon_right}>{iconRight}</span>}
        </div>
        {error && <span className={styles.error}>{error}</span>}
        {hint && !error && <span className={styles.hint}>{hint}</span>}
      </div>
    );
  },
);

Input.displayName = 'Input';
