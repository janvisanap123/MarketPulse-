export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gold-light bg-canvas/70 px-6 py-12 text-center">
      {Icon && (
        <div className="mb-3 rounded-full bg-cream p-3 text-gold-dark">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h4 className="font-serif text-lg font-medium text-brown-espresso">{title}</h4>
      {description && <p className="mt-1 max-w-md text-sm text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
