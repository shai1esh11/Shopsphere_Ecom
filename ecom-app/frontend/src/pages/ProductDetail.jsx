import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import StarRating from '../components/StarRating.jsx';
import PriceTag from '../components/PriceTag.jsx';
import QuantityStepper from '../components/QuantityStepper.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', body: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/products/${slug}`)
      .then(({ data }) => {
        setData(data);
        setActiveImage(0);
        setQuantity(1);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <p className="max-w-7xl mx-auto px-4 py-10 text-ink/50" data-testid="loading-indicator">Loading product…</p>;
  if (!data) return <p className="max-w-7xl mx-auto px-4 py-10" data-testid="product-not-found">Product not found.</p>;

  const { product, related } = data;
  const images = product.images?.length ? product.images : [product.imageUrl];
  const isOutOfStock = product.stock === 0;

  async function handleAddToCart() {
    if (!user) return navigate('/login');
    await addToCart(product.id, quantity);
  }

  async function handleBuyNow() {
    if (!user) return navigate('/login');
    await addToCart(product.id, quantity);
    navigate('/cart');
  }

  async function submitReview(e) {
    e.preventDefault();
    if (!user) return navigate('/login');
    setSubmitting(true);
    try {
      await api.post(`/products/${slug}/reviews`, reviewForm);
      const { data: fresh } = await api.get(`/products/${slug}`);
      setData(fresh);
      setReviewForm({ rating: 5, title: '', body: '' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8" data-testid="product-detail-page" data-product-id={product.id}>
      <div className="grid md:grid-cols-[80px_1fr_360px] gap-6">
        <div className="flex md:flex-col gap-2 order-2 md:order-1">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActiveImage(i)}
              data-testid={`thumbnail-${i}`}
              className={`w-16 h-16 rounded border-2 overflow-hidden ${activeImage === i ? 'border-ember' : 'border-ink/10'}`}
            >
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>

        <div className="order-1 md:order-2">
          <div className="bg-white rounded-lg border border-ink/10 aspect-square overflow-hidden mb-4">
            <img src={images[activeImage]} alt={product.title} data-testid="product-main-image" className="w-full h-full object-cover" />
          </div>
        </div>

        <div className="order-3 flex flex-col gap-3">
          <p className="text-xs uppercase tracking-wide text-ink/40">{product.brand}</p>
          <h1 className="font-display text-2xl font-semibold" data-testid="product-detail-title">{product.title}</h1>
          <StarRating rating={Number(product.rating)} count={product.reviewCount} size="lg" />
          <div className="border-t border-b border-ink/10 py-3">
            <PriceTag price={product.price} originalPrice={product.originalPrice} size="lg" />
          </div>

          <p
            className={`text-sm font-medium ${isOutOfStock ? 'text-ember' : 'text-teal'}`}
            data-testid="product-stock-status"
          >
            {isOutOfStock ? 'Currently out of stock' : product.stock <= 5 ? `Only ${product.stock} left in stock — order soon` : 'In stock'}
          </p>

          {!isOutOfStock && (
            <div className="flex items-center gap-3">
              <span className="text-sm text-ink/60">Qty:</span>
              <QuantityStepper quantity={quantity} onChange={setQuantity} max={product.stock} />
            </div>
          )}

          <button onClick={handleAddToCart} disabled={isOutOfStock} data-testid="pdp-add-to-cart" className="btn-secondary w-full">
            Add to Cart
          </button>
          <button onClick={handleBuyNow} disabled={isOutOfStock} data-testid="pdp-buy-now" className="btn-primary w-full">
            Buy Now
          </button>

          <div className="bg-paper rounded-md p-3 text-xs text-ink/60 mt-2">
            <p>Free returns within 30 days.</p>
            <p>Ships from and sold by ShopSphere.</p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-[1fr_360px] gap-6 mt-10">
        <div>
          <h2 className="font-display text-lg font-semibold mb-2">About this item</h2>
          <p className="text-sm text-ink/70 leading-relaxed whitespace-pre-line" data-testid="product-description">
            {product.description}
          </p>
        </div>
      </div>

      <div className="mt-10 border-t border-ink/10 pt-8">
        <h2 className="font-display text-lg font-semibold mb-4">Customer reviews</h2>

        {user && (
          <form onSubmit={submitReview} data-testid="review-form" className="bg-white border border-ink/10 rounded-lg p-4 mb-6 max-w-lg space-y-3">
            <h3 className="font-semibold text-sm">Write a review</h3>
            <div>
              <label className="label" htmlFor="review-rating">Rating</label>
              <select
                id="review-rating"
                data-testid="review-rating-select"
                className="input w-auto"
                value={reviewForm.rating}
                onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>{r} star{r > 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="review-title">Title</label>
              <input
                id="review-title"
                data-testid="review-title-input"
                className="input"
                required
                value={reviewForm.title}
                onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
              />
            </div>
            <div>
              <label className="label" htmlFor="review-body">Review</label>
              <textarea
                id="review-body"
                data-testid="review-body-input"
                className="input"
                rows={3}
                required
                value={reviewForm.body}
                onChange={(e) => setReviewForm({ ...reviewForm, body: e.target.value })}
              />
            </div>
            <button type="submit" disabled={submitting} data-testid="review-submit-button" className="btn-primary text-sm">
              {submitting ? 'Submitting…' : 'Submit review'}
            </button>
          </form>
        )}

        <div className="space-y-4" data-testid="reviews-list">
          {product.reviews?.length === 0 && <p className="text-sm text-ink/50">No reviews yet — be the first.</p>}
          {product.reviews?.map((r) => (
            <div key={r.id} className="border-b border-ink/10 pb-4" data-testid="review-item">
              <StarRating rating={r.rating} />
              <p className="font-semibold text-sm mt-1">{r.title}</p>
              <p className="text-xs text-ink/40 mb-1">by {r.user?.firstName} {r.user?.lastName?.[0]}.</p>
              <p className="text-sm text-ink/70">{r.body}</p>
            </div>
          ))}
        </div>
      </div>

      {related?.length > 0 && (
        <div className="mt-10 border-t border-ink/10 pt-8">
          <h2 className="font-display text-lg font-semibold mb-4">Related products</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4" data-testid="related-products">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
