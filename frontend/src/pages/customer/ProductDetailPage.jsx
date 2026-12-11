import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import { productsApi } from '../../api/endpoints';
import { useCart } from '../../context/CartContext';
import { extractApiError, formatINR } from '../../utils/formatters';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import ProductArtwork from '../../components/common/ProductArtwork';
import ProductCard from '../../components/customer/ProductCard';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { getItemQuantity, increment, decrement } = useCart();

  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [detail, list] = await Promise.all([
          productsApi.getById(id),
          productsApi.getAll(),
        ]);
        if (!active) return;
        setProduct(detail);
        setAllProducts(list);
      } catch (err) {
        if (!active) return;
        setError(extractApiError(err, 'Product not found.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return allProducts
      .filter(
        (p) =>
          p.product_category === product.category &&
          Number(p.product_id) !== Number(product.product_id)
      )
      .slice(0, 5);
  }, [allProducts, product]);

  const qty = product ? getItemQuantity(product.product_id) : 0;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-12">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-zepto-purple hover:text-zepto-pink transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Catalog
          </Link>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 gap-8 rounded-3xl bg-white p-6 sm:p-10 border border-slate-100 shadow-card animate-pulse">
            <div className="h-80 rounded-2xl bg-slate-100" />
            <div className="space-y-4 py-4">
              <div className="h-5 w-28 rounded bg-slate-100" />
              <div className="h-9 w-3/4 rounded bg-slate-100" />
              <div className="h-8 w-32 rounded bg-slate-100" />
              <div className="h-24 w-full rounded bg-slate-100" />
            </div>
          </div>
        ) : error || !product ? (
          <div className="rounded-3xl bg-white border border-rose-200 p-10 text-center max-w-lg mx-auto space-y-4">
            <h2 className="text-xl font-bold text-slate-900">
              {error || 'Product unavailable'}
            </h2>
            <Link
              to="/"
              className="inline-flex items-center rounded-xl bg-zepto-purple px-5 py-2.5 text-sm font-bold text-white"
            >
              Return to Store
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12 rounded-3xl bg-white p-6 sm:p-10 border border-slate-100 shadow-card">
            <ProductArtwork
              category={product.category}
              productName={product.prod_name}
              size="lg"
              showBadge
            />

            <div className="flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-zepto-lavender px-3 py-1 text-xs font-bold text-zepto-purple">
                    {product.category}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
                    <Clock className="h-3.5 w-3.5" />
                    10-Minute Delivery Promise
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {product.prod_name}
                </h1>

                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-extrabold text-slate-900">
                    {formatINR(product.price)}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    Inclusive of all taxes
                  </span>
                </div>

                {/* Specs Grid */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Product ID
                    </p>
                    <p className="text-sm font-bold text-slate-800 mt-0.5">
                      #{product.product_id}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Category
                    </p>
                    <p className="text-sm font-bold text-slate-800 mt-0.5">
                      {product.category}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 rounded-2xl bg-zepto-lavender/60 border border-purple-100 p-4 text-xs text-slate-700">
                  <div className="flex items-center gap-2 font-semibold text-zepto-purple">
                    <Truck className="h-4 w-4 text-zepto-pink" />
                    <span>Free delivery on orders above ₹199</span>
                  </div>
                  <div className="flex items-center gap-2 font-semibold text-zepto-purple">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    <span>Freshness &amp; quality checked before dispatch</span>
                  </div>
                  <div className="flex items-center gap-2 font-semibold text-zepto-purple">
                    <Sparkles className="h-4 w-4 text-amber-500" />
                    <span>Use promo ZEPTO10 at checkout for 10% savings</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-100">
                {qty === 0 ? (
                  <button
                    type="button"
                    onClick={() => increment(product)}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-2xl bg-zepto-pink hover:bg-zepto-pink-hover px-8 py-3.5 text-sm font-bold text-white shadow-md shadow-pink-500/20 transition-all"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Add to Cart
                  </button>
                ) : (
                  <div className="inline-flex items-center rounded-2xl bg-zepto-pink text-white shadow-md">
                    <button
                      type="button"
                      onClick={() => decrement(product.product_id)}
                      className="px-4 py-3.5 hover:bg-zepto-pink-hover rounded-l-2xl transition-colors"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="px-4 text-sm font-extrabold">{qty} in Cart</span>
                    <button
                      type="button"
                      onClick={() => increment(product)}
                      className="px-4 py-3.5 hover:bg-zepto-pink-hover rounded-r-2xl transition-colors"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {qty > 0 && (
                  <Link
                    to="/cart"
                    className="inline-flex items-center justify-center rounded-2xl bg-zepto-purple hover:bg-zepto-purple-dark px-6 py-3.5 text-sm font-bold text-white transition-colors"
                  >
                    Go to Cart →
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">
              More in {product.category}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {relatedProducts.map((item) => (
                <ProductCard key={item.product_id} product={item} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
