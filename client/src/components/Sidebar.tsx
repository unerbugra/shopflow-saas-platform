import { Link, useLocation } from 'react-router-dom';
import LogoutModal from './Logout';
import { useState } from 'react';

export default function Sidebar() {
  const location = useLocation();
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const handleLogoutClick = () => {
    setIsLogoutModalOpen(true);
  };

  const menuItems = [
    {
      name: 'Dashboard',
      path: '/',
      icon: (
        <>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </>
      )
    },
    {
      name: 'Siparişler',
      path: '/orders',
      icon: (
        <>
          <path d="m3 7 9-4 9 4v10l-9 4-9-4z" />
          <path d="m3 7 9 4 9-4M12 11v10M7.5 5l9 4" />
        </>
      )
    },
    {
      name: 'Ürünler',
      path: '/products',
      icon: (
        <>
          <path d="M20 13.5 13.5 20a2 2 0 0 1-2.8 0L3 12.3V3h9.3l7.7 7.7a2 2 0 0 1 0 2.8Z" />
          <circle cx="7.5" cy="7.5" r="1" />
        </>
      )
    },
    {
      name: 'Müşteriler',
      path: '/customers',
      icon: (
        <>
          <circle cx="9" cy="8" r="3" />
          <path d="M3 21v-2a6 6 0 0 1 12 0v2" />
          <path d="M16 5a3 3 0 0 1 0 6M21 21v-2a6 6 0 0 0-4-5.7" />
        </>
      )
    },
    {
      name: 'Kampanyalar',
      path: '/campaigns',
      icon: (
        <>
          <path d="m3 11 17-5v12L3 14z" />
          <path d="m6 15 2 6h4l-2-5M20 10h2M20 14h2" />
        </>
      )
    },
    {
      name: 'Ayarlar',
      path: '/settings',
      icon: (
        <>
          <path d="M4 6h16M4 12h16M4 18h16" />
          <circle cx="8" cy="6" r="2" fill="currentColor" />
          <circle cx="16" cy="12" r="2" fill="currentColor" />
          <circle cx="10" cy="18" r="2" fill="currentColor" />
        </>
      )
    }
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-slate-200 flex flex-col p-5 z-10">

      {/* Marka */}
      <div className="flex items-center gap-3 px-2 mb-10 mt-2">
        <div className="h-10 w-10 shrink-0 rounded-xl bg-indigo-600 flex items-center justify-center text-white text-xl font-bold shadow-sm">
          S
        </div>

        <div>
          <div className="text-xl font-bold tracking-tight text-slate-900">
            Shopflow
          </div>
          <div className="text-xs font-medium text-slate-500">
            Yönetim Paneli
          </div>
        </div>
      </div>

      {/* Navigasyon */}
      <div className="px-3 mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Menü
      </div>

      <nav className="space-y-1.5 flex-1 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.name}
              to={item.path}
              aria-current={isActive ? 'page' : undefined}
              className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-colors duration-200 ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5 shrink-0"
                aria-hidden="true"
              >
                {item.icon}
              </svg>

              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Çıkış */}
      <div className="border-t border-slate-100 pt-4 mt-4">
        <button
          type="button"
          onClick={handleLogoutClick}
          className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors duration-200 cursor-pointer"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-5 h-5 shrink-0"
            aria-hidden="true"
          >
            <path d="M10 17l5-5-5-5M15 12H3" />
            <path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5" />
          </svg>

          Çıkış Yap
        </button>
      </div>

      <LogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
      />
    </aside>
  );
}