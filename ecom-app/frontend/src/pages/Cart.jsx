import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import QuantityStepper from '../components/QuantityStepper.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Cart() {
  const { cart, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();

  if (cart.items.length === 0) {
    return (
      <EmptyState
        icon="🛒"
        title="Your cart is empty"
        message="Looks like you haven't added anything yet. Start browsing to find something you'll love."
        action={
          <Link to="/search" data-testid="continue-shopping-link" className="btn-primary">
            Continue shopping
          </Link>
        }
      />
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8" data-testid="cart-page">
      <h1 className="font-display text-2xl font-semibold mb-6">Shopping Cart</h1>
      <div className="grid md:grid-cols-[1fr_300px] gap-8">
        <div className="space-y-4" data-testid="cart-items-list">
          {cart.items.map((item) => (
            <div key={item.id} className="flex gap-4 bg-white border border-ink/10 rounded-lg p-4" data-testid="cart-item" data-product-id={item.productId}>
              <img src={item.product.imageUrl} alt={item.product.title} className="w-24 h-24 object-cover rounded-md" />
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <Link to={`/product/${item.product.slug}`} className="font-medium text-sm hover:text-ember" data-testid="cart-item-title">
                    {item.product.title}
                  </Link>
                  <p className="text-xs text-teal mt-1">In stock</p>
                </div>
                <div className="flex items-center justify-between">
                  <QuantityStepper
                    quantity={item.quantity}
                    onChange={(q) => updateQuantity(item.id, q)}
                    max={item.product.stock}
                  />
                  <button
                    onClick={() => removeItem(item.id)}
                    data-testid="cart-item-remove"
                    className="text-xs text-ember hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <p className="font-mono font-semibold text-sm" data-testid="cart-item-line-total">
                ${(item.product.price * item.quantity).toFixed(2)}
              </p>
            </div>
          ))}
        </div>

        <div className="bg-white border border-ink/10 rounded-lg p-5 h-fit">
          <p className="text-sm mb-2">
            Subtotal ({cart.itemCount} item{cart.itemCount !== 1 ? 's' : ''}):{' '}
            <span className="font-mono font-semibold" data-testid="cart-subtotal">${cart.subtotal.toFixed(2)}</span>
          </p>
          <button onClick={() => navigate('/checkout')} data-testid="proceed-to-checkout-button" className="btn-primary w-full mt-2">
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
