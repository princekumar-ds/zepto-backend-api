import { Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zepto-purple text-white">
            <Zap className="h-4 w-4 fill-current text-zepto-pink" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Zepto Express</p>
            <p className="text-xs text-slate-500">Groceries delivered in 10 minutes</p>
          </div>
        </div>

        <div className="flex items-center gap-5 text-xs font-medium text-slate-500">
          <Link to="/" className="hover:text-zepto-purple transition-colors">
            Shop Catalog
          </Link>
          <Link to="/cart" className="hover:text-zepto-purple transition-colors">
            My Cart
          </Link>
          <Link to="/login" className="hover:text-zepto-purple transition-colors">
            Account
          </Link>
        </div>
      </div>
    </footer>
  );
}
