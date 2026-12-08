import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export function Input({
  label,
  id,
  name,
  type = 'text',
  required = false,
  error = '',
  hint = '',
  leftIcon = null,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const resolvedType = isPassword && showPassword ? 'text' : type;

  const inputClasses = [
    'mp-input',
    leftIcon ? 'mp-input--has-left' : '',
    isPassword ? 'mp-input--has-right' : '',
    error ? 'mp-input--error' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="mp-field">
      {label && (
        <label htmlFor={inputId} className="mp-label">
          <span>{label}</span>
          {required && (
            <span className="mp-label__required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <div className="mp-input-wrap">
        {leftIcon && (
          <span className="mp-input-icon-left" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          name={name}
          type={resolvedType}
          required={required}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          className={inputClasses}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="mp-input-toggle"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
          </button>
        )}
      </div>
      {error && (
        <p id={errorId} className="mp-field__error" role="alert">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={hintId} className="mp-field__hint">
          {hint}
        </p>
      )}
    </div>
  );
}
