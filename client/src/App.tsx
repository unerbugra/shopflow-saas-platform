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


// Rotaları ve Sidebar görünümünü Context'e göre yöneteceğimiz ana gövde
function AppContent() {
  const { user } = useAuth();

  return (
    <div className="flex w-full min-h-screen bg-gray-50 text-gray-900">

      {/* Kullanıcı rolüne göre Sidebar */}
      {user && user.role === 'admin' && <Sidebar />}
      {user && user.role === 'customer' && <CustomerSidebar />}

      <div className={`flex-1 w-full ${user ? 'pl-64' : ''}`}>
        <Routes>

          {/* Herkese açık (Public) Rotalar */}
          <Route path="/login" element={<LoginForm />} />
          <Route path="/register" element={<RegisterForm />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Ana Sayfa - Kullanıcı rolüne göre */}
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

          {/* Korumalı (Protected) Rotalar */}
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