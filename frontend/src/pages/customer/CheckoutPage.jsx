import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  Zap,
  PackageCheck,
} from 'lucide-react';
import { customersApi, ordersApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { calculateBill, extractApiError, formatINR } from '../../utils/formatters';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import Badge from '../../components/common/Badge';
import BillSummary from '../../components/customer/BillSummary';

export default function CheckoutPage() {
  const { isAdmin } = useAuth();
  const { items, subtotal, removeItem } = useCart();
  const toast = useToast();

  const [promoCode] = useState(() => sessionStorage.getItem('zepto_promo') || '');
  const [custId, setCustId] = useState(
    () => localStorage.getItem('zepto_last_cust_id') || ''
  );
  const [customers, setCustomers] = useState([]);
  const [placing, setPlacing] = useState(false);
  const [placedOrders, setPlacedOrders] = useState([]);
  const [orderErrors, setOrderErrors] = useState([]);

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    customersApi
      .getAll()
      .then((list) => {
        if (active) setCustomers(list);
      })
      .catch(() => {
        // Admin customer lookup is optional convenience
      });
    return () => {
      active = false;
    };
  }, [isAdmin]);

  const bill = calculateBill(subtotal, promoCode);

  const handlePlaceOrders = async (e) => {
    e.preventDefault();
    const parsedCustId = parseInt(custId, 10);
    if (!Number.isFinite(parsedCustId) || parsedCustId <= 0) {
      toast.error('Please enter a valid positive Customer ID (cust_id).');
      return;
    }
    if (items.length === 0) {
      toast.error('Your cart is empty.');
      return;
    }

    localStorage.setItem('zepto_last_cust_id', String(parsedCustId));
    setPlacing(true);
    setOrderErrors([]);

    const successes = [];
    const failures = [];

    for (const item of items) {
      try {
        const res = await ordersApi.placeOrder({
          cust_id: parsedCustId,
          product_id: item.product_id,
          quantity: item.quantity,
        });
        if (res?.order) {
          successes.push(res.order);
        }
        removeItem(item.product_id);
      } catch (err) {
        failures.push({
          product_id: item.product_id,
          prod_name: item.prod_name,
          reason: extractApiError(err, 'Failed to place order for item.'),
        });
      }
    }

    setPlacing(false);

    if (successes.length > 0) {
      setPlacedOrders((prev) => [...prev, ...successes]);
      toast.success(
        `${successes.length} ${successes.length === 1 ? 'order' : 'orders'} confirmed!`
      );
    }
    if (failures.length > 0) {
      setOrderErrors(failures);
      toast.error(`${failures.length} item(s) could not be ordered.`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
        <div className="space-y-1">
          <Link
            to="/cart"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zepto-purple hover:text-zepto-pink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Cart
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Express Checkout
          </h1>
        </div>

        {/* Instant Order Confirmation View */}
        {placedOrders.length > 0 && (
          <section className="rounded-3xl bg-white border border-emerald-200 p-6 sm:p-8 shadow-card space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 shrink-0">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    Order Confirmed!
                  </h2>
                  <p className="text-sm text-slate-500">
                    Dispatched for customer{' '}
                    <span className="font-bold text-slate-800">
                      {placedOrders[0].customer_name} (#{placedOrders[0].cust_id})
                    </span>{' '}
                    • Arriving in ~10 minutes
                  </p>
                </div>
              </div>

              <Link
                to="/"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-zepto-purple hover:bg-zepto-purple-dark px-5 py-2.5 text-xs font-bold text-white transition-colors"
              >
                <Zap className="h-4 w-4 text-zepto-pink" />
                Shop More
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {placedOrders.map((order) => (
                <div
                  key={order.order_id}
                  className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-zepto-purple">
                      <PackageCheck className="h-4 w-4" />
                      Order #{order.order_id}
                    </span>
                    <Badge label={order.order_status} />
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    {order.product_name}
                  </p>
                  <div className="flex items-center justify-between text-xs text-slate-600 pt-1 border-t border-slate-200/60">
                    <span>
                      Qty: <strong className="text-slate-900">{order.quantity}</strong> ×{' '}
                      {formatINR(order.price)}
                    </span>
                    <span className="text-sm font-extrabold text-slate-900">
                      {formatINR(order.order_val)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Per-item failures if any */}
        {orderErrors.length > 0 && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-rose-800">
              <AlertTriangle className="h-4 w-4" />
              <span>Some items could not be ordered</span>
            </div>
            <ul className="space-y-1 text-xs text-rose-700 list-disc pl-5">
              {orderErrors.map((err) => (
                <li key={err.product_id}>
                  <strong>{err.prod_name}:</strong> {err.reason}
                </li>
              ))}
            </ul>
          </div>
        )}

        {items.length > 0 ? (
          <form onSubmit={handlePlaceOrders} className="grid lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-2 space-y-5">
              {/* Customer Selection / Input */}
              <div className="rounded-2xl bg-white border border-slate-100 p-6 shadow-card space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zepto-lavender text-zepto-purple">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Customer Verification
                    </h2>
                    <p className="text-xs text-slate-500">
                      Enter the Customer ID (`cust_id`) registered in the store database
                    </p>
                  </div>
                </div>

                {isAdmin && customers.length > 0 && (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">
                      Quick Select Customer (Admin)
                    </label>
                    <select
                      value={custId}
                      onChange={(e) => setCustId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-zepto-purple focus:bg-white focus:outline-none"
                    >
                      <option value="">-- Choose a customer --</option>
                      {customers.map((c) => (
                        <option key={c.cust_id} value={c.cust_id}>
                          #{c.cust_id} — {c.customer_name} ({c.city})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-600 mb-1.5">
                    Customer ID (cust_id) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={custId}
                    onChange={(e) => setCustId(e.target.value)}
                    placeholder="e.g. 1"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm font-semibold text-slate-900 focus:border-zepto-purple focus:bg-white focus:outline-none focus:ring-2 focus:ring-zepto-purple/15"
                  />
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    Each cart item places a live order via{' '}
                    <code className="text-slate-600">POST /orders</code> and deducts stock
                    atomically.
                  </p>
                </div>
              </div>

              {/* Order Items Review */}
              <div className="rounded-2xl bg-white border border-slate-100 p-6 shadow-card space-y-3">
                <h2 className="text-base font-bold text-slate-900">
                  Order Items ({items.length})
                </h2>
                <div className="divide-y divide-slate-100">
                  {items.map((item) => (
                    <div
                      key={item.product_id}
                      className="flex items-center justify-between py-3 text-sm"
                    >
                      <div>
                        <p className="font-bold text-slate-900">{item.prod_name}</p>
                        <p className="text-xs text-slate-500">
                          Qty {item.quantity} × {formatINR(item.price)}
                        </p>
                      </div>
                      <span className="font-extrabold text-slate-900">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bill + Confirm Button */}
            <div className="space-y-4">
              <BillSummary
                subtotal={subtotal}
                promoCode={promoCode}
                showPromoInput={false}
              />

              <button
                type="submit"
                disabled={placing}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-zepto-pink hover:bg-zepto-pink-hover disabled:opacity-60 py-4 text-sm font-bold text-white shadow-lg shadow-pink-500/20 transition-all"
              >
                <Zap className="h-4 w-4 fill-current" />
                <span>
                  {placing
                    ? 'Placing Orders...'
                    : `Place Order • ${formatINR(bill.grandTotal)}`}
                </span>
              </button>
            </div>
          </form>
        ) : (
          placedOrders.length === 0 && (
            <div className="rounded-2xl bg-white border border-slate-100 p-10 text-center max-w-md mx-auto space-y-3">
              <p className="text-base font-bold text-slate-800">No items to checkout</p>
              <Link
                to="/"
                className="inline-flex items-center rounded-xl bg-zepto-pink px-5 py-2.5 text-sm font-bold text-white"
              >
                Explore Products
              </Link>
            </div>
          )
        )}
      </main>

      <Footer />
    </div>
  );
}
