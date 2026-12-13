export default function Select({ label, error, options = [], className = '', id, children, ...props }) {
  const selectId = id || props.name;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={selectId} className="mp-label">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`mp-input ${error ? 'border-red-500 focus:border-red-500' : ''}`}
        {...props}
      >
        {children ||
          options.map((opt) => {
            const value = typeof opt === 'string' ? opt : opt.value;
            const text = typeof opt === 'string' ? opt : opt.label;
            return (
              <option key={value} value={value}>
                {text}
              </option>
            );
          })}
      </select>
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}
