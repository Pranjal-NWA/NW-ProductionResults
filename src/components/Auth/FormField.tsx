import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

type FormFieldProps = {
  label: string;
  placeholder: string;
  type?: 'text' | 'email' | 'password';
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  error?: string;
};

export function FormField({
  label,
  placeholder,
  type = 'text',
  value,
  onChange,
  autoComplete,
  error,
}: FormFieldProps) {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const inputType =
    isPassword && showPassword ? 'text' : type;

  const fieldId = label.toLowerCase().replace(/\s+/g, '-');
  const errorId = `${fieldId}-error`;

  return (
    <div className="field-wrapper">
      <label className="field" htmlFor={fieldId}>
        <span className="field-label">{label}</span>

        <span className="field-control">
          <input
            id={fieldId}
            type={inputType}
            value={value}
            placeholder={placeholder}
            autoComplete={autoComplete}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            onChange={(event) =>
              onChange(event.target.value)
            }
          />

          {isPassword && (
            <button
              type="button"
              className="icon-button"
              onClick={() =>
                setShowPassword((current) => !current)
              }
              aria-label={
                showPassword
                  ? 'Hide password'
                  : 'Show password'
              }
            >
              {showPassword ? (
                <EyeOff size={19} />
              ) : (
                <Eye size={19} />
              )}
            </button>
          )}
        </span>
      </label>

      {error && (
        <p className="field-error" id={errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}