import { type HTMLAttributes, type ReactNode } from 'react';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'mint' | 'purple';
  size?: 'sm' | 'md';
  dot?: boolean;
  numeric?: boolean;
}

export function Badge({
  variant = 'default',
  size = 'md',
  dot = false,
  numeric = false,
  className = '',
  children,
  ...props
}: BadgeProps) {
  const baseStyles = 'inline-flex items-center gap-1.5 font-medium rounded-control';

  const variantStyles = {
    default: 'bg-surface-container-high text-text border border-border',
    success: 'bg-emerald-primary/10 text-emerald-primary border border-emerald-primary/20',
    warning: 'bg-warning-amber/10 text-warning-amber border border-warning-amber/20',
    danger: 'bg-danger-red/10 text-danger-red border border-danger-red/20',
    info: 'bg-info-blue/10 text-info-blue border border-info-blue/20',
    mint: 'bg-acid-mint text-navy border border-acid-mint',
    purple: 'bg-accent-purple/10 text-accent-purple border border-accent-purple/20',
  };

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
  };

  const dotColors = {
    default: 'bg-muted',
    success: 'bg-emerald-primary',
    warning: 'bg-warning-amber',
    danger: 'bg-danger-red',
    info: 'bg-info-blue',
    mint: 'bg-navy',
    purple: 'bg-accent-purple',
  };

  if (numeric) {
    return (
      <span
        className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
        {...props}
      >
        {children}
      </span>
    );
  }

  if (dot) {
    return (
      <span
        className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
        {...props}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${dotColors[variant]}`} aria-hidden="true" />
        {children}
      </span>
    );
  }

  return (
    <span
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}

export interface ChipProps extends HTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'selected' | 'filter';
  removable?: boolean;
  onRemove?: () => void;
  icon?: ReactNode;
}

export function Chip({
  variant = 'default',
  removable = false,
  onRemove,
  icon,
  className = '',
  children,
  ...props
}: ChipProps) {
  const baseStyles = 'inline-flex items-center gap-1.5 px-3 py-1 font-medium rounded-control transition-colors duration-state-change';

  const variantStyles = {
    default: 'bg-surface border border-border text-text hover:bg-surface-variant',
    selected: 'bg-emerald-primary text-white hover:bg-emerald-deep',
    filter: 'bg-surface border border-border text-text hover:border-emerald-primary',
  };

  return (
    <span className={`${baseStyles} ${variantStyles[variant]} ${className}`}>
      <button
        type="button"
        className="inline-flex items-center gap-1.5 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focal"
        {...props}
      >
        {icon && <span aria-hidden="true">{icon}</span>}
        {children}
      </button>
      {removable && (
        <button
          type="button"
          onClick={onRemove}
          className="p-0.5 rounded-full hover:bg-text/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focal"
          aria-label={`Remove ${children}`}
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      )}
    </span>
  );
}