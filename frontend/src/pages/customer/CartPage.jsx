import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatINR } from '../../utils/formatters';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import ProductArtwork from '../../components/common/ProductArtwork';
import BillSummary from '../../components/customer/BillSummary';

export default function CartPage() {
  const { items, totalItems, subtotal, increment, decrement, removeItem, clearCart } =
    useCart();
  const [promoCode, setPromoCode] = useState(
    () => sessionStorage.getItem('zepto_promo') || ''
  );
  const navigate = useNavigate();

  const handleApplyPromo = (code) => {
    setPromoCode(code);
    sessionStorage.setItem('zepto_promo', code);
  };

  const handleClearPromo = () => {
    setPromoCode('');
    sessionStorage.removeItem('zepto_promo');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zepto-purple hover:text-zepto-pink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Continue Shopping
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Your Cart ({totalItems})
            </h1>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-rose-600 hover:border-rose-200 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Cart
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="rounded-3xl bg-white border border-slate-100 p-12 text-center shadow-card max-w-lg mx-auto space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-zepto-lavender text-zepto-purple">
              <ShoppingBag className="h-8 w-8" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900">Your cart is empty</h2>
            <p className="text-sm text-slate-500">
              Add groceries, snacks, or daily essentials and get them delivered in 10 minutes.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-2xl bg-zepto-pink hover:bg-zepto-pink-hover px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors"
            >
              Browse Products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6 items-start">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-3">
              <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-800">
                <Clock className="h-4 w-4 shrink-0" />
                <span>Shipment ready for 10-minute express dispatch</span>
              </div>

              <div className="rounded-2xl bg-white border border-slate-100 shadow-card divide-y divide-slate-100">
                {items.map((item) => (
                  <div
                    key={item.product_id}
                    className="flex items-center justify-between gap-4 p-4 sm:p-5"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <Link to={`/products/${item.product_id}`} className="shrink-0">
                        <ProductArtwork
                          category={item.category}
                          productName={item.prod_name}
                          size="sm"
                        />
                      </Link>
                      <div className="min-w-0">
                        <Link
                          to={`/products/${item.product_id}`}
                          className="block text-sm sm:text-base font-bold text-slate-900 hover:text-zepto-purple truncate"
                        >
                          {item.prod_name}
                        </Link>
                        <p className="text-xs text-slate-500 mt-0.5">{item.category}</p>
                        <p className="text-sm font-extrabold text-slate-900 mt-1">
                          {formatINR(item.price)} each
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 sm:gap-5 shrink-0">
                      <div className="inline-flex items-center rounded-xl bg-zepto-pink text-white">
                        <button
                          type="button"
                          onClick={() => decrement(item.product_id)}
                          className="px-2.5 py-1.5 hover:bg-zepto-pink-hover rounded-l-xl"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-extrabold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => increment(item)}
                          className="px-2.5 py-1.5 hover:bg-zepto-pink-hover rounded-r-xl"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="text-right min-w-[68px]">
                        <p className="text-sm font-extrabold text-slate-900">
                          {formatINR(item.price * item.quantity)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.product_id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary & CTA */}
            <div className="space-y-4">
              <BillSummary
                subtotal={subtotal}
                promoCode={promoCode}
                onApplyPromo={handleApplyPromo}
                onClearPromo={handleClearPromo}
              />

              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-zepto-pink hover:bg-zepto-pink-hover py-4 text-sm font-bold text-white shadow-lg shadow-pink-500/20 transition-all"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
