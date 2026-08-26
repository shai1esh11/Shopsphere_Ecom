export default function PriceTag({ price, originalPrice, size = 'md' }) {
  const hasDiscount = originalPrice && Number(originalPrice) > Number(price);
  const pct = hasDiscount ? Math.round((1 - price / originalPrice) * 100) : 0;
  const big = size === 'lg' ? 'text-2xl' : 'text-base';
  return (
    <div className="flex items-baseline gap-2 font-mono" data-testid="price-tag">
      <span className={`font-semibold text-ink ${big}`} data-testid="price-current">
        ${Number(price).toFixed(2)}
      </span>
      {hasDiscount && (
        <>
          <span className="text-ink/40 line-through text-xs" data-testid="price-original">
            ${Number(originalPrice).toFixed(2)}
          </span>
          <span className="text-teal text-xs font-semibold bg-teal-light px-1.5 py-0.5 rounded" data-testid="price-discount-badge">
            -{pct}%
          </span>
        </>
      )}
    </div>
  );
}
