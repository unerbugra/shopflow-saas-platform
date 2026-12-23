import { Link, useLocation } from 'react-router-dom';
import LogoutModal from './Logout';
import { useState } from 'react';
import { useCart } from '../context/CartContext';

export default function CustomerSidebar() {
  const location = useLocation();
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const { cart } = useCart();

  const cartItemCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex flex-wrap items-center justify-between gap-4 min-h-20 py-4">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">

            <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white text-xl font-bold">
              S
            </div>

            <span className="text-xl font-bold tracking-tight text-slate-900">
              Shopflow
            </span>

          </Link>

          {/* Navigation */}
          <nav className="flex items-center gap-2 sm:gap-6">

            <Link
              to="/"
              className={`text-sm font-semibold transition-colors ${
                location.pathname === '/'
                  ? 'text-indigo-600'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Mağaza
            </Link>

            <Link
              to="/cart"
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                location.pathname === '/cart'
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5"
                aria-hidden="true"
              >
                <path d="M3 3h2l2.5 12h11L21 7H6" />
                <circle cx="9" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>

              <span>Sepetim</span>

              <span className="min-w-5 h-5 px-1.5 flex items-center justify-center rounded-full bg-indigo-600 text-white text-xs">
                {cartItemCount}
              </span>
            </Link>

            <div className="hidden sm:block h-6 w-px bg-slate-200" />

            <button
              type="button"
              onClick={() => setIsLogoutModalOpen(true)}
              className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5"
                aria-hidden="true"
              >
                <path d="M10 17l5-5-5-5M15 12H3" />
                <path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" />
              </svg>

              <span>Çıkış Yap</span>
            </button>

          </nav>
        </div>
      </div>

      <LogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
      />

    </header>
  );
}