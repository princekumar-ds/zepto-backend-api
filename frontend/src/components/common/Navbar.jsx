import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Zap,
  Search,
  ShoppingBag,
  ShieldCheck,
  LogOut,
  User,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { formatINR } from '../../utils/formatters';

export default function Navbar({ searchQuery = '', onSearchChange }) {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { totalItems, subtotal } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-gradient-to-r from-zepto-purple-dark via-zepto-purple to-[#4E008E] text-white shadow-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3 sm:gap-5">
          {/* Brand + Delivery promise */}
          <div className="flex items-center gap-4 shrink-0">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zepto-pink text-white shadow-sm group-hover:scale-105 transition-transform">
                <Zap className="h-5 w-5 fill-current" />
              </div>
              <div className="leading-none">
                <span className="text-xl font-extrabold tracking-tight">zepto</span>
                <span className="block text-[10px] font-semibold uppercase tracking-widest text-pink-200">
                  Express
                </span>
              </div>
            </Link>

            <div className="hidden md:flex items-center gap-2 rounded-xl bg-white/10 px-3 py-1.5 border border-white/10">
              <MapPin className="h-4 w-4 text-zepto-pink shrink-0" />
              <div className="leading-tight">
                <p className="text-xs font-bold text-white">Delivery in 10 mins</p>
                <p className="text-[11px] text-purple-200">Express Dark Store</p>
              </div>
            </div>
          </div>

          {/* Search bar on catalog */}
          {isHome && onSearchChange ? (
            <div className="hidden sm:flex flex-1 max-w-xl">
              <div className="relative w-full">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder='Search "milk", "snacks", "fruits"...'
                  className="w-full rounded-xl bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-zepto-pink shadow-inner"
                />
              </div>
            </div>
          ) : (
            <div className="flex-1" />
          )}

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {isAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 px-3 py-2 text-xs sm:text-sm font-semibold transition-colors"
              >
                <ShieldCheck className="h-4 w-4 text-pink-300" />
                <span className="hidden sm:inline">Admin Console</span>
                <span className="sm:hidden">Admin</span>
              </Link>
            )}

            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <div className="hidden lg:flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs">
                  <User className="h-3.5 w-3.5 text-pink-300" />
                  <span className="max-w-[140px] truncate font-medium">
                    {user?.email || `User #${user?.id}`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3 py-2 text-xs sm:text-sm font-semibold transition-colors"
                  title="Log out"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden md:inline">Logout</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors"
              >
                <User className="h-4 w-4" />
                <span>Login</span>
              </Link>
            )}

            <Link
              to="/cart"
              className="relative inline-flex items-center gap-2 rounded-xl bg-zepto-pink hover:bg-zepto-pink-hover px-3.5 py-2 text-xs sm:text-sm font-bold text-white shadow-sm transition-colors"
            >
              <ShoppingBag className="h-4 w-4" />
              {totalItems > 0 ? (
                <div className="flex items-center gap-1.5">
                  <span>{totalItems} {totalItems === 1 ? 'item' : 'items'}</span>
                  <span className="hidden sm:inline text-pink-100">•</span>
                  <span className="hidden sm:inline">{formatINR(subtotal)}</span>
                </div>
              ) : (
                <span>Cart</span>
              )}
            </Link>
          </div>
        </div>

        {/* Mobile search */}
        {isHome && onSearchChange && (
          <div className="pb-3 sm:hidden">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search groceries in 10 mins..."
                className="w-full rounded-xl bg-white py-2 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-zepto-pink"
              />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
