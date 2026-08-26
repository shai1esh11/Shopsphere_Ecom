import { useCart } from '../context/CartContext.jsx';

export default function Toast() {
  const { toast } = useCart();
  if (!toast) return null;
  const tone = toast.tone === 'error' ? 'bg-ink text-white border-ember' : 'bg-ink text-white border-teal';
  return (
    <div
      data-testid="toast"
      data-tone={toast.tone}
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-md shadow-card-hover border-l-4 ${tone} animate-[fadein_0.15s_ease-out]`}
    >
      {toast.message}
    </div>
  );
}
