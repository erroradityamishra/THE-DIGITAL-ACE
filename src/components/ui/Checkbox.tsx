import { forwardRef, type InputHTMLAttributes } from 'react';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  description?: string;
  fullWidth?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, description, fullWidth = false, className = '', id, ...props }, ref) => {
    const checkboxId = id || `checkbox-${Math.random().toString(36).slice(2, 9)}`;

    return (
      <label className={`${fullWidth ? 'w-full' : ''} cursor-pointer`}>
        <div className="flex items-start gap-3 min-h-11">
          <input
            ref={ref}
            type="checkbox"
            id={checkboxId}
            className={`
              h-4 w-4 mt-0.5 shrink-0 accent-emerald-primary
              border-border rounded-sm
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focal
              ${className}
            `}
            {...props}
          />
          {(label || description) && (
            <div className="flex flex-col gap-0.5 text-sm">
              {label && <span className="font-semibold text-text">{label}</span>}
              {description && <span className="text-muted">{description}</span>}
            </div>
          )}
        </div>
      </label>
    );
  },
);

Checkbox.displayName = 'Checkbox';

export interface CheckboxGroupProps {
  label: string;
  description?: string;
  options: Array<{ value: string; label: string; description?: string; disabled?: boolean }>;
  value: string[];
  onChange: (value: string[]) => void;
  error?: string;
  fullWidth?: boolean;
}

export function CheckboxGroup({
  label,
  description,
  options,
  value,
  onChange,
  error,
  fullWidth = false,
}: CheckboxGroupProps) {
  const groupId = `checkbox-group-${Math.random().toString(36).slice(2, 9)}`;
  const errorId = error ? `${groupId}-error` : undefined;

  const handleChange = (optionValue: string, checked: boolean) => {
    const newValue = checked ? [...value, optionValue] : value.filter((v) => v !== optionValue);
    onChange(newValue);
  };

  return (
    <fieldset className={`${fullWidth ? 'w-full' : ''}`}>
      <legend className="px-1 text-label-md font-semibold mb-2">
        {label}
        {description && <span className="font-normal text-muted ml-2 text-sm">({description})</span>}
      </legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={`
              flex min-h-11 items-center gap-3 rounded-control border px-4 py-2 text-sm
              transition-colors duration-state-change
              ${option.disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-surface-variant cursor-pointer'}
            `}
          >
            <input
              type="checkbox"
              name={groupId}
              value={option.value}
              checked={value.includes(option.value)}
              onChange={(e) => handleChange(option.value, e.target.checked)}
              disabled={option.disabled}
              className="h-4 w-4 accent-emerald-primary focus-visible:ring-2 focus-visible:ring-focal"
            />
            <div className="flex flex-col gap-0.5">
              <span className="font-semibold text-text">{option.label}</span>
              {option.description && <span className="text-muted text-xs">{option.description}</span>}
            </div>
          </label>
        ))}
      </div>
      {error && <p id={errorId} role="alert" className="mt-2 text-body-sm text-danger">{error}</p>}
    </fieldset>
  );
}