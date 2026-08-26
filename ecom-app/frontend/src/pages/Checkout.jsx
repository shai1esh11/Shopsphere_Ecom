import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useCart } from '../context/CartContext.jsx';

const TAX_RATE = 0.08;
const FLAT_SHIPPING = 5.99;
const FREE_SHIPPING_THRESHOLD = 50;

export default function Checkout() {
  const { cart, refresh } = useCart();
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [addressForm, setAddressForm] = useState({
    fullName: '', line1: '', line2: '', city: '', state: '', postalCode: '', country: 'USA', isDefault: false,
  });
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/addresses').then(({ data }) => {
      setAddresses(data.addresses);
      const def = data.addresses.find((a) => a.isDefault) || data.addresses[0];
      if (def) setSelectedAddressId(def.id);
      else setShowNewAddress(true);
    });
  }, []);

  const shipping = cart.subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING;
  const tax = Number((cart.subtotal * TAX_RATE).toFixed(2));
  const total = Number((cart.subtotal + tax + shipping).toFixed(2));

  async function handleSaveAddress(e) {
    e.preventDefault();
    const { data } = await api.post('/addresses', addressForm);
    setAddresses((prev) => [data.address, ...prev]);
    setSelectedAddressId(data.address.id);
    setShowNewAddress(false);
  }

  async function handlePlaceOrder() {
    setError('');
    if (!selectedAddressId) {
      setError('Please select or add a shipping address.');
      return;
    }
    setPlacing(true);
    try {
      const last4 = cardNumber.replace(/\s/g, '').slice(-4);
      const { data } = await api.post('/orders', { addressId: selectedAddressId, paymentLast4: last4 });
      await refresh();
      navigate(`/order-confirmation/${data.order.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place order.');
    } finally {
      setPlacing(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8" data-testid="checkout-page">
      <h1 className="font-display text-2xl font-semibold mb-6">Checkout</h1>
      <div className="grid md:grid-cols-[1fr_320px] gap-8">
        <div className="space-y-6">
          <section className="bg-white border border-ink/10 rounded-lg p-5" data-testid="shipping-address-section">
            <h2 className="font-semibold mb-3">1. Shipping address</h2>
            {addresses.length > 0 && !showNewAddress && (
              <div className="space-y-2 mb-3">
                {addresses.map((a) => (
                  <label key={a.id} className="flex items-start gap-2 border border-ink/10 rounded-md p-3 cursor-pointer" data-testid="address-option">
                    <input
                      type="radio"
                      name="address"
                      checked={selectedAddressId === a.id}
                      onChange={() => setSelectedAddressId(a.id)}
                      data-testid="address-radio"
                    />
                    <span className="text-sm">
                      <strong>{a.fullName}</strong><br />
                      {a.line1}{a.line2 ? `, ${a.line2}` : ''}<br />
                      {a.city}, {a.state} {a.postalCode}, {a.country}
                    </span>
                  </label>
                ))}
                <button onClick={() => setShowNewAddress(true)} data-testid="add-new-address-button" className="text-sm text-ember hover:underline">
                  + Add a new address
                </button>
              </div>
            )}

            {showNewAddress && (
              <form onSubmit={handleSaveAddress} className="grid grid-cols-2 gap-3" data-testid="new-address-form">
                <div className="col-span-2">
                  <label className="label" htmlFor="fullName">Full name</label>
                  <input id="fullName" required className="input" data-testid="address-fullname-input" value={addressForm.fullName} onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })} />
                </div>
                <div className="col-span-2">
                  <label className="label" htmlFor="line1">Address line 1</label>
                  <input id="line1" required className="input" data-testid="address-line1-input" value={addressForm.line1} onChange={(e) => setAddressForm({ ...addressForm, line1: e.target.value })} />
                </div>
                <div>
                  <label className="label" htmlFor="city">City</label>
                  <input id="city" required className="input" data-testid="address-city-input" value={addressForm.city} onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })} />
                </div>
                <div>
                  <label className="label" htmlFor="state">State</label>
                  <input id="state" required className="input" data-testid="address-state-input" value={addressForm.state} onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })} />
                </div>
                <div>
                  <label className="label" htmlFor="postalCode">Postal code</label>
                  <input id="postalCode" required className="input" data-testid="address-postal-input" value={addressForm.postalCode} onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })} />
                </div>
                <div>
                  <label className="label" htmlFor="country">Country</label>
                  <input id="country" required className="input" data-testid="address-country-input" value={addressForm.country} onChange={(e) => setAddressForm({ ...addressForm, country: e.target.value })} />
                </div>
                <button type="submit" data-testid="save-address-button" className="btn-primary col-span-2 w-fit">Use this address</button>
              </form>
            )}
          </section>

          <section className="bg-white border border-ink/10 rounded-lg p-5" data-testid="payment-section">
            <h2 className="font-semibold mb-3">2. Payment method</h2>
            <label className="label" htmlFor="cardNumber">Card number (mock — no real charge)</label>
            <input
              id="cardNumber"
              data-testid="card-number-input"
              className="input max-w-xs"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
            />
          </section>

          <section className="bg-white border border-ink/10 rounded-lg p-5" data-testid="review-items-section">
            <h2 className="font-semibold mb-3">3. Review items</h2>
            <ul className="space-y-2">
              {cart.items.map((item) => (
                <li key={item.id} className="flex justify-between text-sm" data-testid="checkout-review-item">
                  <span>{item.product.title} × {item.quantity}</span>
                  <span className="font-mono">${(item.product.price * item.quantity).toFixed(2)}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="bg-white border border-ink/10 rounded-lg p-5 h-fit" data-testid="order-summary">
          <h2 className="font-semibold mb-3">Order summary</h2>
          <dl className="space-y-1.5 text-sm">
            <div className="flex justify-between"><dt>Items subtotal</dt><dd className="font-mono" data-testid="summary-subtotal">${cart.subtotal.toFixed(2)}</dd></div>
            <div className="flex justify-between"><dt>Shipping</dt><dd className="font-mono" data-testid="summary-shipping">{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</dd></div>
            <div className="flex justify-between"><dt>Estimated tax</dt><dd className="font-mono" data-testid="summary-tax">${tax.toFixed(2)}</dd></div>
            <div className="flex justify-between font-semibold text-base border-t border-ink/10 pt-2 mt-2">
              <dt>Order total</dt><dd className="font-mono" data-testid="summary-total">${total.toFixed(2)}</dd>
            </div>
          </dl>
          {error && <p className="text-ember text-sm mt-3" data-testid="checkout-error">{error}</p>}
          <button onClick={handlePlaceOrder} disabled={placing} data-testid="place-order-button" className="btn-primary w-full mt-4">
            {placing ? 'Placing order…' : 'Place your order'}
          </button>
        </aside>
      </div>
    </div>
  );
}
