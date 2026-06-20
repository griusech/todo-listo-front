import { forwardRef } from 'react';
import clsx from 'clsx';
import styles from './Button.module.css';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'icon';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  loadingText?: string;
}

const VARIANT_CLASS: Record<Variant, string> = {
  primary: styles.primary,
  secondary: styles.secondary,
  danger: styles.danger,
  ghost: styles.ghost,
  icon: styles.icon,
};

const SIZE_CLASS: Record<Size, string> = {
  sm: styles.sm,
  md: styles.md,
  lg: styles.lg,
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      loadingText,
      className = '',
      disabled,
      children,
      ...rest
    },
    ref,
  ) => {
    const cls = clsx(
      styles.btn,
      VARIANT_CLASS[variant],
      SIZE_CLASS[size],
      loading && styles.loading,
      className,
    );

    return (
      <button
        ref={ref}
        className={cls}
        disabled={disabled || loading}
        {...rest}
      >
        {loading && !loadingText && <span className={styles.spinner} />}
        {loading ? (
          <span className={!loadingText ? styles.label_hidden : ''}>
            {loadingText || children}
          </span>
        ) : (
          children
        )}
      </button>
    );
  },
);

Button.displayName = 'Button';
