import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders';
import Products from './pages/Products';
import LoginForm from './components/Login';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider, useAuth } from './context/AuthContext';
import RegisterForm from './components/Register';
import CustomerStorefront from './pages/CustomerStorefront';
import Unauthorized from './pages/Unauthorized';
import CustomerSidebar from './components/CustomerSidebar';
import CartProvider from "./context/CartContext";
import Cart from "./pages/Cart";

function AppContent() {
  const { user } = useAuth();

  const isAdmin = user?.role === 'admin';
  const isCustomer = user?.role === 'customer';

  return (
    <div className="flex flex-col w-full min-h-screen bg-slate-50 text-slate-900">

      {/* Admin Sidebar */}
      {isAdmin && <Sidebar />}

      {/* Customer Navigation */}
      {isCustomer && <CustomerSidebar />}

      <div className={`flex-1 w-full ${isAdmin ? 'pl-64' : ''}`}>

        <Routes>

          {/* Public Rotalar */}
          <Route path="/login" element={<LoginForm />} />
          <Route path="/register" element={<RegisterForm />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Ana Sayfa */}
          <Route
            path="/"
            element={
              <ProtectedRoute allowedRoles={['admin', 'customer']}>
                {user?.role === 'customer'
                  ? <CustomerStorefront />
                  : <Dashboard />}
              </ProtectedRoute>
            }
          />

          {/* Admin Rotaları */}
          <Route
            path="/orders"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Orders />
              </ProtectedRoute>
            }
          />

          <Route
            path="/products"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Products />
              </ProtectedRoute>
            }
          />

          {/* Müşteri Rotaları */}
          <Route
            path="/cart"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <Cart />
              </ProtectedRoute>
            }
          />

        </Routes>

      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <AppContent />
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;