import { type HTMLAttributes } from 'react';

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  label?: string;
  variant?: 'default' | 'mint' | 'emerald' | 'warning' | 'danger';
}

export function Progress({
  value,
  max = 100,
  size = 'md',
  showLabel = false,
  label,
  variant = 'default',
  className = '',
  ...props
}: ProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  const sizeStyles = {
    sm: 'h-1.5',
    md: 'h-2',
    lg: 'h-3',
  };

  const barStyles = {
    default: 'bg-mint',
    mint: 'bg-mint',
    emerald: 'bg-emerald-primary',
    warning: 'bg-warning-amber',
    danger: 'bg-danger-red',
  };

  const trackStyles = {
    default: 'bg-surface-variant',
    mint: 'bg-surface-variant',
    emerald: 'bg-emerald-primary/20',
    warning: 'bg-warning-amber/20',
    danger: 'bg-danger-red/20',
  };

  return (
    <div className={className} {...props}>
      {(showLabel || label) && (
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-label-sm font-semibold">{label ?? `${Math.round(percentage)}%`}</span>
          {showLabel && <span className="text-mono-sm text-muted tabular-nums">{Math.round(percentage)}%</span>}
        </div>
      )}
      <div className={`${sizeStyles[size]} rounded-full overflow-hidden ${trackStyles[variant]}`} role="progressbar" aria-valuenow={Math.round(percentage)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div
          className={`h-full transition-all duration-500 ease-out ${barStyles[variant]}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export interface CircularProgressProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
  label?: string;
  variant?: 'default' | 'mint' | 'emerald' | 'warning' | 'danger';
}

export function CircularProgress({
  value,
  max = 100,
  size = 48,
  strokeWidth = 4,
  showLabel = true,
  label,
  variant = 'default',
  className = '',
  ...props
}: CircularProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - percentage / 100);

  const variantColors = {
    default: 'var(--mint)',
    mint: 'var(--mint)',
    emerald: 'var(--emerald-primary)',
    warning: 'var(--warning-amber)',
    danger: 'var(--danger-red)',
  };

  const trackColors = {
    default: 'var(--border)',
    mint: 'var(--border)',
    emerald: 'var(--emerald-primary)',
    warning: 'var(--warning-amber)',
    danger: 'var(--danger-red)',
  };

  return (
    <div className={`inline-flex flex-col items-center ${className}`} {...props}>
      <svg width={size} height={size} className="transform -rotate-90" role="img" aria-label={`${label ?? 'Progress'}: ${Math.round(percentage)}%`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColors[variant]}
          strokeWidth={strokeWidth}
          className="text-surface"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={variantColors[variant]}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-500 ease-out"
          style={{ strokeDashoffset }}
        />
      </svg>
      {(showLabel || label) && (
        <div className="mt-2 text-center">
          {showLabel && <span className="text-mono-md font-semibold tabular-nums">{Math.round(percentage)}%</span>}
          {label && <p className="text-body-sm text-muted mt-0.5">{label}</p>}
        </div>
      )}
    </div>
  );
}

export interface StepProgressProps {
  steps: number;
  currentStep: number;
  labels?: string[];
  variant?: 'default' | 'mint';
}

export function StepProgress({ steps, currentStep, labels, variant = 'mint' }: StepProgressProps) {
  const activeColor = variant === 'mint' ? 'var(--mint)' : 'var(--emerald-primary)';
  const inactiveColor = 'var(--border)';

  return (
    <div className="flex items-center gap-2" role="progressbar" aria-valuenow={currentStep} aria-valuemin={1} aria-valuemax={steps} aria-label="Setup progress">
      {Array.from({ length: steps }, (_, i) => {
        const step = i + 1;
        const isActive = step <= currentStep;
        const isCurrent = step === currentStep;

        return (
          <div key={step} className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <div
                className="h-1.5 flex-1 rounded-full transition-colors duration-state-change"
                style={{ backgroundColor: isActive ? activeColor : inactiveColor }}
              />
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center transition-all duration-state-change ${
                  isActive ? `bg-${variant}` : 'bg-surface border border-border'
                }`}
                style={isActive ? { backgroundColor: activeColor } : {}}
              >
                {isActive && !isCurrent && (
                  <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                )}
                {isCurrent && <div className="w-2 h-2 rounded-full bg-white" />}
              </div>
            </div>
            {labels && labels[i] && (
              <span className={`text-label-sm ${isActive ? 'font-semibold text-text' : 'text-muted'}`}>
                {labels[i]}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}