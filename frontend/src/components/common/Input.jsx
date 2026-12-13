export default function Input({ label, error, className = '', id, ...props }) {
  const inputId = id || props.name;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="mp-label">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`mp-input ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : ''}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}
