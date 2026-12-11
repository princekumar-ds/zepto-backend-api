import { Link } from 'react-router-dom';
import { Minus, Plus, Clock } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatINR } from '../../utils/formatters';
import ProductArtwork from '../common/ProductArtwork';

export default function ProductCard({ product }) {
  const { getItemQuantity, increment, decrement } = useCart();
  const qty = getItemQuantity(product.product_id);
  const price = product.product_price ?? product.price ?? 0;
  const category = product.product_category ?? product.category ?? 'General';

  return (
    <div className="group flex flex-col justify-between rounded-2xl bg-white border border-slate-100 p-3.5 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200">
      <div>
        <Link to={`/products/${product.product_id}`} className="block">
          <ProductArtwork
            category={category}
            productName={product.prod_name}
            size="md"
          />
        </Link>

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-md bg-zepto-lavender px-2 py-0.5 text-[11px] font-semibold text-zepto-purple truncate max-w-[140px]">
            {category}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 shrink-0">
            <Clock className="h-3 w-3" />
            10m
          </span>
        </div>

        <Link
          to={`/products/${product.product_id}`}
          className="mt-2 block text-sm sm:text-[15px] font-bold text-slate-900 hover:text-zepto-purple transition-colors line-clamp-2 min-h-[2.5rem]"
        >
          {product.prod_name}
        </Link>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 pt-2 border-t border-slate-50">
        <div>
          <p className="text-base font-extrabold text-slate-900">{formatINR(price)}</p>
        </div>

        {qty === 0 ? (
          <button
            type="button"
            onClick={() => increment(product)}
            className="rounded-xl border border-zepto-pink bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-zepto-pink hover:bg-zepto-pink hover:text-white transition-colors"
          >
            Add
          </button>
        ) : (
          <div className="inline-flex items-center rounded-xl bg-zepto-pink text-white shadow-sm">
            <button
              type="button"
              onClick={() => decrement(product.product_id)}
              className="px-2.5 py-1.5 hover:bg-zepto-pink-hover rounded-l-xl transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="px-2 text-xs font-extrabold min-w-[22px] text-center">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => increment(product)}
              className="px-2.5 py-1.5 hover:bg-zepto-pink-hover rounded-r-xl transition-colors"
              aria-label="Increase quantity"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
