export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  const variants = {
    primary:
      'bg-brown-espresso text-canvas hover:bg-brown border border-brown-espresso shadow-soft',
    gold:
      'bg-gold text-white hover:bg-gold-dark border border-gold shadow-soft',
    secondary:
      'bg-cream text-brown-espresso hover:bg-gold-light/40 border border-gold-light',
    outline:
      'bg-transparent text-brown-espresso hover:bg-cream border border-gold-light',
    danger:
      'bg-red-700 text-white hover:bg-red-800 border border-red-700',
    ghost:
      'bg-transparent text-brown hover:bg-cream/80 border border-transparent',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs font-medium rounded-lg',
    md: 'px-4 py-2 text-sm font-medium rounded-lg',
    lg: 'px-6 py-3 text-sm font-semibold rounded-xl',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 transition duration-150 focus:outline-none focus:ring-2 focus:ring-gold/30 disabled:opacity-50 disabled:cursor-not-allowed ${
        variants[variant] || variants.primary
      } ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
