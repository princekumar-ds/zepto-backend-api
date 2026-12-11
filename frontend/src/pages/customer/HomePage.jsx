import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpDown, RefreshCw, ShoppingBag, PackageX } from 'lucide-react';
import { productsApi } from '../../api/endpoints';
import { useCart } from '../../context/CartContext';
import { extractApiError, formatINR } from '../../utils/formatters';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import HeroBanner from '../../components/customer/HeroBanner';
import CategoryPills from '../../components/customer/CategoryPills';
import ProductCard from '../../components/customer/ProductCard';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');

  const { totalItems, subtotal } = useCart();

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await productsApi.getAll();
      setProducts(list);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load products from the server.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const categories = useMemo(() => {
    const unique = new Set(
      products
        .map((p) => p.product_category)
        .filter((cat) => typeof cat === 'string' && cat.trim() !== '')
    );
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All' || product.product_category === selectedCategory;
      const matchesQuery =
        !q ||
        String(product.prod_name || '').toLowerCase().includes(q) ||
        String(product.product_category || '').toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort(
        (a, b) => Number(a.product_price || 0) - Number(b.product_price || 0)
      );
    }
    if (sortBy === 'price-desc') {
      return [...list].sort(
        (a, b) => Number(b.product_price || 0) - Number(a.product_price || 0)
      );
    }
    return list;
  }, [products, selectedCategory, searchQuery, sortBy]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        <HeroBanner productCount={products.length} categoryCount={categories.length} />

        {/* Category Filter Bar + Sort */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Shop by Category
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                {filteredProducts.length}{' '}
                {filteredProducts.length === 1 ? 'item' : 'items'} available for 10-min delivery
              </p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <ArrowUpDown className="h-4 w-4 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 focus:border-zepto-purple focus:outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          <CategoryPills
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
        </section>

        {/* Product Grid */}
        <section>
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {Array.from({ length: 10 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-white border border-slate-100 p-3.5 shadow-card animate-pulse space-y-3"
                >
                  <div className="h-40 rounded-xl bg-slate-100" />
                  <div className="h-3 w-20 rounded bg-slate-100" />
                  <div className="h-4 w-full rounded bg-slate-100" />
                  <div className="flex justify-between items-center pt-2">
                    <div className="h-5 w-14 rounded bg-slate-100" />
                    <div className="h-8 w-16 rounded-xl bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl bg-white border border-rose-200 p-8 text-center max-w-lg mx-auto space-y-4">
              <p className="text-base font-bold text-rose-700">{error}</p>
              <p className="text-xs text-slate-500">
                Make sure your Flask API is running at{' '}
                <code className="bg-slate-100 px-1.5 py-0.5 rounded">
                  http://127.0.0.1:5000
                </code>
              </p>
              <button
                type="button"
                onClick={fetchProducts}
                className="inline-flex items-center gap-2 rounded-xl bg-zepto-purple hover:bg-zepto-purple-dark px-5 py-2.5 text-sm font-bold text-white transition-colors"
              >
                <RefreshCw className="h-4 w-4" />
                Retry
              </button>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-100 p-12 text-center space-y-3">
              <PackageX className="h-10 w-10 text-slate-300 mx-auto" />
              <h3 className="text-lg font-bold text-slate-800">No matching products</h3>
              <p className="text-sm text-slate-500">
                Try clearing your search or switching back to all categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="inline-flex items-center rounded-xl bg-zepto-lavender px-4 py-2 text-xs font-bold text-zepto-purple hover:bg-purple-200/70 transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.product_id} product={product} />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Mobile Floating Cart Pill */}
      {totalItems > 0 && (
        <div className="sticky bottom-4 z-30 mx-auto w-full max-w-md px-4 sm:hidden">
          <Link
            to="/cart"
            className="flex items-center justify-between rounded-2xl bg-zepto-pink px-5 py-3.5 text-white shadow-xl"
          >
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="h-5 w-5" />
              <div>
                <p className="text-xs font-semibold text-pink-100">
                  {totalItems} {totalItems === 1 ? 'item' : 'items'}
                </p>
                <p className="text-sm font-extrabold">{formatINR(subtotal)}</p>
              </div>
            </div>
            <span className="text-sm font-bold">View Cart →</span>
          </Link>
        </div>
      )}

      <Footer />
    </div>
  );
}
