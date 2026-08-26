export default function QuantityStepper({ quantity, onChange, max = 99, disabled = false }) {
  return (
    <div className="inline-flex items-center border border-ink/15 rounded-md" data-testid="quantity-stepper">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, quantity - 1))}
        disabled={disabled || quantity <= 1}
        data-testid="quantity-decrement"
        className="w-8 h-8 flex items-center justify-center hover:bg-paper disabled:opacity-40"
        aria-label="Decrease quantity"
      >
        −
      </button>
      <span data-testid="quantity-value" className="w-8 text-center text-sm font-medium">
        {quantity}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, quantity + 1))}
        disabled={disabled || quantity >= max}
        data-testid="quantity-increment"
        className="w-8 h-8 flex items-center justify-center hover:bg-paper disabled:opacity-40"
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}
