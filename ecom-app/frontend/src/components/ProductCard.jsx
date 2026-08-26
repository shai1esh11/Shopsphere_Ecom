import { Link } from 'react-router-dom';
import StarRating from './StarRating.jsx';
import PriceTag from './PriceTag.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const isDeal = product.originalPrice && Number(product.originalPrice) > Number(product.price);
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isOutOfStock = product.stock === 0;

  async function handleAdd(e) {
    e.preventDefault();
    if (!user) return navigate('/login');
    await addToCart(product.id, 1);
  }

  return (
    <Link
      to={`/product/${product.slug}`}
      data-testid="product-card"
      data-product-id={product.id}
      className="group flex flex-col bg-white rounded-lg border border-ink/10 shadow-card hover:shadow-card-hover transition-shadow relative overflow-hidden"
    >
      {isDeal && (
        <span className="absolute top-2 left-2 z-10 bg-ember text-white text-[11px] font-bold uppercase tracking-wide px-2 py-1 rounded-sm" data-testid="deal-badge">
          Deal
        </span>
      )}
      <div className="aspect-square bg-paper overflow-hidden">
        <img
          src={product.imageUrl}
          alt={product.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      <div className="flex flex-col gap-1.5 p-3 flex-1">
        <span className="text-[11px] uppercase tracking-wide text-ink/40">{product.category?.name || product.brand}</span>
        <h3 className="text-sm font-medium text-ink line-clamp-2 leading-snug" data-testid="product-title">
          {product.title}
        </h3>
        <StarRating rating={Number(product.rating)} count={product.reviewCount} />
        <div className="mt-auto pt-1">
          <PriceTag price={product.price} originalPrice={product.originalPrice} />
          {isOutOfStock ? (
            <p className="text-xs text-ember font-medium mt-1" data-testid="stock-status">Out of stock</p>
          ) : isLowStock ? (
            <p className="text-xs text-ember font-medium mt-1" data-testid="stock-status">Only {product.stock} left</p>
          ) : null}
        </div>
        <button
          onClick={handleAdd}
          disabled={isOutOfStock}
          data-testid="add-to-cart-button"
          className="btn-secondary w-full mt-2 text-xs py-2"
        >
          {isOutOfStock ? 'Out of stock' : 'Add to cart'}
        </button>
      </div>
    </Link>
  );
}
