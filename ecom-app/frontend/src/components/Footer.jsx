export default function Footer() {
  return (
    <footer className="bg-ink text-white/70 mt-16" data-testid="footer">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
        <div>
          <h4 className="text-white font-semibold mb-3">Get to know us</h4>
          <ul className="space-y-2">
            <li>About ShopSphere</li>
            <li>Careers</li>
            <li>Press releases</li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Make money with us</h4>
          <ul className="space-y-2">
            <li>Sell on ShopSphere</li>
            <li>Become an affiliate</li>
            <li>Advertise your products</li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Payment products</h4>
          <ul className="space-y-2">
            <li>Business card</li>
            <li>Shop with points</li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Let us help you</h4>
          <ul className="space-y-2">
            <li>Your account</li>
            <li>Returns centre</li>
            <li>Help</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs">
        <span className="font-display text-base">ShopSphere</span> — a demo storefront built for test-automation practice. Not a real store.
      </div>
    </footer>
  );
}
