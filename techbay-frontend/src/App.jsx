/**
 * App.jsx — Antigravity App Root
 * ──────────────────────────────
 * Root component that:
 * 1. Wraps everything in AuthProvider + CartProvider (state management)
 * 2. Uses MainLayout for the persistent UI shell (Navbar, Cart, AI Chat, Particles)
 * 3. Defines all routes
 * 
 * ROUTES:
 * /           → HomePage (hero, spotlight, product grid)
 * /products   → ProductsPage (catalog with sidebar filters)
 * /product/:id → ProductDetailPage
 * /checkout   → CheckoutPage (also accessible via /order)
 * /admin      → AdminDashboard (protected)
 * /login      → LoginPage
 */
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import MainLayout from './components/MainLayout';
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/OrdersPage';
import AdminDashboard from './pages/AdminDashboard';
import LoginPage from './pages/LoginPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <MainLayout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/product/:id" element={<ProductDetailPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/order" element={<CheckoutPage />} />
              <Route path="/my-orders" element={<OrdersPage />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/login" element={<LoginPage />} />
            </Routes>
          </MainLayout>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
