import { type ReactNode } from 'react';

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps<T extends string = string> {
  label: string;
  description?: string;
  options: readonly RadioOption[];
  value: T;
  onChange: (value: T) => void;
  error?: string;
  layout?: 'vertical' | 'grid' | 'cards';
  fullWidth?: boolean;
}

export function RadioGroup<T extends string = string>({
  label,
  description,
  options,
  value,
  onChange,
  error,
  layout = 'vertical',
  fullWidth = false,
}: RadioGroupProps) {
  const groupId = `radio-group-${Math.random().toString(36).slice(2, 9)}`;
  const errorId = error ? `${groupId}-error` : undefined;

  const handleChange = (optionValue: string) => {
    onChange(optionValue as T);
  };

  const isSelected = (optionValue: string) => value === optionValue;

  const baseOptionStyles = `
    flex items-center gap-3 rounded-control border px-4 py-3 text-sm
    transition-all duration-state-change
    focus-within:ring-2 focus-within:ring-focal
  `;

  const layoutStyles = {
    vertical: 'flex flex-col gap-2',
    grid: 'grid gap-2 sm:grid-cols-2',
    cards: 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3',
  };

  const optionStyles = {
    vertical: `
      ${baseOptionStyles}
      hover:bg-surface-variant cursor-pointer
    `,
    grid: `
      ${baseOptionStyles}
      hover:bg-surface-variant cursor-pointer
    `,
    cards: `
      ${baseOptionStyles}
      border-border bg-surface hover:border-emerald-primary hover:bg-surface-variant cursor-pointer
      flex flex-col items-start gap-2 p-4
    `,
  };

  const selectedStyles = {
    vertical: 'border-emerald-primary bg-emerald-primary/5',
    grid: 'border-emerald-primary bg-emerald-primary/5',
    cards: 'border-emerald-primary bg-emerald-primary/5 ring-2 ring-emerald-primary/20',
  };

  return (
    <fieldset className={`${fullWidth ? 'w-full' : ''}`}>
      <legend className="px-1 text-label-md font-semibold mb-2">
        {label}
        {description && <span className="font-normal text-muted ml-2 text-sm">({description})</span>}
      </legend>
      <div className={layoutStyles[layout]} role="radiogroup" aria-labelledby={`${groupId}-label`}>
        {options.map((option) => (
          <label
            key={option.value}
            className={`
              ${optionStyles[layout]}
              ${isSelected(option.value) ? selectedStyles[layout] : ''}
              ${option.disabled ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            <input
              type="radio"
              name={groupId}
              value={option.value}
              checked={isSelected(option.value)}
              onChange={() => handleChange(option.value)}
              disabled={option.disabled}
              className="sr-only"
              aria-describedby={option.description ? `${groupId}-${option.value}-desc` : undefined}
            />
            <div className="flex items-start gap-3 w-full">
              <div className={`
                flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2
                ${isSelected(option.value)
                  ? 'border-emerald-primary bg-emerald-primary'
                  : 'border-border bg-surface'}
                transition-colors duration-state-change
              `}>
                {isSelected(option.value) && (
                  <svg className="h-2.5 w-2.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <circle cx="12" cy="12" r="8" />
                  </svg>
                )}
              </div>
              <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`
                    font-semibold truncate
                    ${isSelected(option.value) ? 'text-emerald-primary' : 'text-text'}
                  `}>
                    {option.label}
                  </span>
                  {option.icon && <span className="text-muted" aria-hidden="true">{option.icon}</span>}
                </div>
                {option.description && (
                  <p
                    id={`${groupId}-${option.value}-desc`}
                    className="text-body-sm text-muted"
                  >
                    {option.description}
                  </p>
                )}
              </div>
            </div>
          </label>
        ))}
      </div>
      {error && <p id={errorId} role="alert" className="mt-2 text-body-sm text-danger">{error}</p>}
    </fieldset>
  );
}

export interface SegmentedControlProps {
  label?: string;
  options: Array<{ value: string; label: string; icon?: ReactNode }>;
  value: string;
  onChange: (value: string) => void;
  fullWidth?: boolean;
  error?: string;
}

export function SegmentedControl({
  label,
  options,
  value,
  onChange,
  fullWidth = false,
  error,
}: SegmentedControlProps) {
  const groupId = `segmented-${Math.random().toString(36).slice(2, 9)}`;
  const errorId = error ? `${groupId}-error` : undefined;

  return (
    <div className={`${fullWidth ? 'w-full' : ''}`}>
      {label && (
        <label className="block text-label-md font-semibold mb-2">{label}</label>
      )}
      <div
        className="inline-flex rounded-full border border-border bg-surface p-1"
        role="radiogroup"
        aria-label={label}
      >
        {options.map((option) => (
          <label
            key={option.value}
            className="cursor-pointer"
          >
            <input
              type="radio"
              name={groupId}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            <button
              type="button"
              className={`
                inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full
                text-label-sm font-medium transition-all duration-state-change
                ${value === option.value
                  ? 'bg-emerald-primary text-white shadow-sm'
                  : 'text-muted hover:text-text hover:bg-surface-container-low'}
              `}
              role="radio"
              aria-checked={value === option.value}
            >
              {option.icon && <span aria-hidden="true">{option.icon}</span>}
              {option.label}
            </button>
          </label>
        ))}
      </div>
      {error && <p id={errorId} role="alert" className="mt-2 text-body-sm text-danger">{error}</p>}
    </div>
  );
}