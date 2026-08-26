export default function StarRating({ rating = 0, count, size = 'sm' }) {
  const rounded = Math.round(rating * 2) / 2;
  const sizeClass = size === 'lg' ? 'text-lg' : 'text-sm';
  return (
    <div className="flex items-center gap-1" data-testid="star-rating" data-rating={rating}>
      <span className={`text-gold ${sizeClass}`} aria-hidden="true">
        {'★'.repeat(Math.floor(rounded))}
        {rounded % 1 !== 0 ? '½' : ''}
        {'☆'.repeat(5 - Math.ceil(rounded))}
      </span>
      <span className="sr-only">{rating} out of 5 stars</span>
      {count !== undefined && (
        <span className="text-xs text-ink/50 hover:underline cursor-pointer" data-testid="review-count">
          {count.toLocaleString()}
        </span>
      )}
    </div>
  );
}
