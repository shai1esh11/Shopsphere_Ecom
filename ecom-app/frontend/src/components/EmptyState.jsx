export default function EmptyState({ icon = '🛒', title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-20 px-4" data-testid="empty-state">
      <div className="text-5xl mb-4" aria-hidden="true">{icon}</div>
      <h2 className="font-display text-xl font-semibold mb-1">{title}</h2>
      <p className="text-ink/60 text-sm max-w-sm mb-5">{message}</p>
      {action}
    </div>
  );
}
