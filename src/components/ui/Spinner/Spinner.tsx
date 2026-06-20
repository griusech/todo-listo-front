import styles from './Spinner.module.css';

interface SpinnerProps {
  size?: number;
  className?: string;
}

export const Spinner = ({ size = 40, className = '' }: SpinnerProps) => (
  <span
    className={`${styles.spinner} ${className}`.trim()}
    style={{ width: size, height: size }}
  />
);
