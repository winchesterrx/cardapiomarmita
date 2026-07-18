import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { UserProvider } from './context/UserContext';
import ProtectedRoute from './components/ProtectedRoute';

import MenuPage        from './pages/Menu';
import CheckoutPage    from './pages/Checkout';
import MyOrders        from './pages/MyOrders';
import AdminLogin      from './pages/AdminLogin';
import AdminDashboard  from './pages/AdminDashboard';
import AdminMenu       from './pages/AdminMenu';
import AdminCoupons    from './pages/AdminCoupons';
import KitchenReport   from './pages/KitchenReport';

export default function App() {
  return (
    <AuthProvider>
      <UserProvider>
        <CartProvider>
          <BrowserRouter>
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                background: '#2a2420',
                color: '#fafaf9',
                border: '1px solid rgba(251,191,36,0.2)',
                borderRadius: '12px',
                fontFamily: 'Inter, sans-serif',
                fontSize: '0.9rem',
              },
              success: {
                iconTheme: { primary: '#f59e0b', secondary: '#1c1917' },
              },
              error: {
                iconTheme: { primary: '#f87171', secondary: '#1c1917' },
              },
            }}
          />
          <Routes>
            {/* Portal Cliente */}
            <Route path="/"          element={<MenuPage />} />
            <Route path="/checkout"  element={<CheckoutPage />} />
            <Route path="/meus-pedidos" element={<MyOrders />} />

            {/* Admin */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={
              <ProtectedRoute><AdminDashboard /></ProtectedRoute>
            } />
            <Route path="/admin/cardapio" element={
              <ProtectedRoute><AdminMenu /></ProtectedRoute>
            } />
            <Route path="/admin/relatorio" element={
              <ProtectedRoute><KitchenReport /></ProtectedRoute>
            } />
            <Route path="/admin/cupons" element={
              <ProtectedRoute><AdminCoupons /></ProtectedRoute>
            } />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
      </UserProvider>
    </AuthProvider>
  );
}
