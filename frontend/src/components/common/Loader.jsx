export default function Loader({ label = 'Loading intelligence...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-14 text-muted">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-gold-light border-t-gold" />
      <p className="text-sm">{label}</p>
    </div>
  );
}
