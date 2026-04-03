/**
 * Navbar.jsx — TechBay Header
 * ───────────────────────────
 * Clean light theme header with:
 * - Inline SVG TechBay logo (tech/shopping bag motif)
 * - Search bar
 * - "Ask AI" green pill button
 * - Cart icon with animated badge count
 * - User profile dropdown
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import {
  ShoppingBag, User, LogOut, Search, Menu, X,
  Sparkles, ChevronDown, Shield, LayoutDashboard
} from 'lucide-react';

function TechBayLogo() {
  return (
    <svg width="32" height="32" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Shopping bag body */}
      <rect x="6" y="14" width="28" height="22" rx="4" fill="#1E3A5F" />
      {/* Bag handle */}
      <path d="M14 14V10C14 6.686 16.686 4 20 4C23.314 4 26 6.686 26 10V14" stroke="#1E3A5F" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      {/* Circuit / tech dots */}
      <circle cx="15" cy="24" r="2" fill="#FF6B35" />
      <circle cx="25" cy="24" r="2" fill="#FF6B35" />
      <circle cx="20" cy="29" r="2" fill="#FF6B35" />
      {/* Circuit lines */}
      <line x1="15" y1="24" x2="20" y2="29" stroke="#FF6B35" strokeWidth="1.2" />
      <line x1="25" y1="24" x2="20" y2="29" stroke="#FF6B35" strokeWidth="1.2" />
      <line x1="15" y1="24" x2="25" y2="24" stroke="#FF6B35" strokeWidth="1.2" />
    </svg>
  );
}

export default function Navbar() {
  const { totalItems, toggleCart } = useCart();
  const { isAuthenticated, user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <nav className="sticky top-0 w-full z-40 bg-white/95 backdrop-blur-md border-b border-border px-4 lg:px-6 py-2.5">
      <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-4">
        {/* Left: Logo + Nav */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-text-secondary hover:text-text transition-colors bg-transparent border-none cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <Link to="/" className="flex items-center gap-2 no-underline group">
            <TechBayLogo />
            <span className="text-xl font-bold font-[var(--font-display)] text-text hidden sm:block tracking-tight">
              Tech<span className="text-accent">Bay</span>
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-1 ml-3">
            <Link to="/products" className="text-text-secondary hover:text-text px-3 py-1.5 text-sm font-medium no-underline transition-colors hover:bg-bg-alt rounded-lg">
              Shop
            </Link>
            {isAdmin && (
              <Link to="/admin" className="text-text-secondary hover:text-primary px-3 py-1.5 text-sm font-medium no-underline transition-colors hover:bg-primary-light rounded-lg flex items-center gap-1.5">
                <LayoutDashboard size={14} />
                Admin
              </Link>
            )}
          </div>
        </div>

        {/* Center: Search */}
        <div className="hidden md:flex flex-1 max-w-lg">
          <div className="flex w-full items-center bg-bg-alt border border-border rounded-lg overflow-hidden focus-within:border-primary focus-within:ring-2 focus-within:ring-primary-light transition-all">
            <div className="pl-4 pr-2 text-text-muted">
              <Search size={16} />
            </div>
            <input
              type="text"
              placeholder="Search products..."
              className="w-full bg-transparent border-none py-2.5 text-sm text-text outline-none placeholder:text-text-muted"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.target.value.trim()) {
                  navigate(`/products?search=${encodeURIComponent(e.target.value.trim())}`);
                }
              }}
            />
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5">
          {/* Ask AI */}
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('open-ai-assistant'))}
            className="hidden sm:flex btn-ai text-xs py-2 px-4 cursor-pointer"
          >
            <Sparkles size={14} />
            Ask AI
          </button>

          {/* Cart */}
          <button
            onClick={toggleCart}
            className="relative flex items-center gap-1.5 p-2 rounded-lg hover:bg-bg-alt transition-colors cursor-pointer bg-transparent border-none text-text-secondary hover:text-text"
            aria-label="Open cart"
          >
            <ShoppingBag size={20} />
            <span className="hidden sm:block text-sm font-medium">Cart</span>
            {totalItems > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                className="absolute -top-0.5 left-5 w-5 h-5 bg-accent text-white text-[10px] font-bold rounded-full flex items-center justify-center"
              >
                {totalItems > 99 ? '99+' : totalItems}
              </motion.span>
            )}
          </button>

          {/* User */}
          {isAuthenticated ? (
            <div className="relative ml-1 pl-2.5 border-l border-border">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-bg-alt transition-colors cursor-pointer bg-transparent border-none text-text"
              >
                <div className="w-7 h-7 rounded-full bg-primary-light border border-border flex items-center justify-center overflow-hidden">
                  <User size={14} className="text-primary" />
                </div>
                <span className="hidden sm:block text-sm font-medium max-w-[100px] truncate">{user?.username}</span>
                <ChevronDown size={14} className={`text-text-muted hidden sm:block transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-52 bg-white border border-border rounded-xl p-1.5 shadow-xl"
                    onMouseLeave={() => setProfileOpen(false)}
                  >
                    <div className="px-3 py-2 border-b border-border mb-1">
                      <p className="text-sm font-medium text-text truncate">{user?.username}</p>
                      <p className="text-xs text-text-muted truncate">{user?.email || 'Customer'}</p>
                    </div>
                    {user?.role === 'ADMIN' ? (
                      <button
                        onClick={() => { navigate('/admin'); setProfileOpen(false); }}
                        className="w-full text-left px-3 py-2 text-sm text-text-secondary hover:text-primary hover:bg-primary-light rounded-lg flex items-center gap-2 cursor-pointer border-none bg-transparent transition-colors"
                      >
                        <Shield size={14} /> Admin Dashboard
                      </button>
                    ) : (
                      <Link
                        to="/my-orders"
                        onClick={() => setProfileOpen(false)}
                        className="w-full text-left px-3 py-2 text-sm text-text-secondary hover:text-primary hover:bg-primary-light rounded-lg flex items-center gap-2 cursor-pointer border-none bg-transparent transition-colors no-underline"
                      >
                        <ShoppingBag size={14} /> My Orders
                      </Link>
                    )}
                    <button
                      onClick={() => { logout(); setProfileOpen(false); }}
                      className="w-full text-left px-3 py-2 text-sm text-text-secondary hover:text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2 cursor-pointer border-none bg-transparent transition-colors"
                    >
                      <LogOut size={14} /> Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <button onClick={() => navigate('/login')} className="btn-primary text-sm py-2 px-5 cursor-pointer ml-1">
              Sign In
            </button>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden border-t border-border mt-2"
          >
            <div className="py-3 space-y-1">
              <Link to="/products" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 text-sm text-text-secondary hover:text-text hover:bg-bg-alt rounded-lg no-underline transition-colors">
                Shop All
              </Link>
              {isAdmin && (
                <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 text-sm text-text-secondary hover:text-primary hover:bg-primary-light rounded-lg no-underline transition-colors">
                  Admin Dashboard
                </Link>
              )}
              <div className="px-3 pt-2">
                <div className="flex items-center bg-bg-alt border border-border rounded-lg overflow-hidden">
                  <div className="pl-3 text-text-muted"><Search size={16} /></div>
                  <input
                    type="text"
                    placeholder="Search products..."
                    className="w-full bg-transparent border-none py-2.5 px-2 text-sm text-text outline-none placeholder:text-text-muted"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.target.value.trim()) {
                        navigate(`/products?search=${encodeURIComponent(e.target.value.trim())}`);
                        setMobileMenuOpen(false);
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
