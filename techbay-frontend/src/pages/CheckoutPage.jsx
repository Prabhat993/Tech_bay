/**
 * CheckoutPage.jsx — Antigravity Checkout
 * ────────────────────────────────────────
 * Order form with shipping info and glass-card order summary.
 * Shows success state with animated checkmark after order placement.
 * 
 * INTEGRATION: Calls orderAPI.createOrder() → Spring Boot backend → MySQL.
 * Clears cart after successful order.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderAPI } from '../api/api';
import { CheckCircle2, ShoppingBag, ArrowRight } from 'lucide-react';

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ customerName: '', customerEmail: '', shippingAddress: '' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // SECURITY GUARD: Check for out-of-stock items at checkout
  const hasOutOfStock = items.some(item => item.product.stockQuantity === 0);
  const outOfStockItems = items.filter(item => item.product.stockQuantity === 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { navigate('/login'); return; }
    setSubmitting(true);
    try {
      await orderAPI.createOrder({
        userId: user.id,
        customerName: form.customerName,
        customerEmail: form.customerEmail,
        shippingAddress: form.shippingAddress,
        items: items.map(i => ({ productId: i.product.id, quantity: i.quantity })),
      });

      // Save purchase IDs for "Past Purchases" personalization
      const purchases = JSON.parse(localStorage.getItem('techbay_purchases') || '[]');
      const newIds = items.map(i => i.product.id);
      localStorage.setItem('techbay_purchases', JSON.stringify([...new Set([...newIds, ...purchases])].slice(0, 50)));
      
      clearCart();
      setSuccess(true);
    } catch (err) {
      alert('Order failed. Please try again.');
    }
    setSubmitting(false);
  };

  // Success state
  if (success) return (
    <div className="min-h-screen pt-24 flex items-center justify-center px-6">
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card p-12 text-center max-w-md">
        <div className="w-16 h-16 rounded-full bg-ai-green/15 flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={32} className="text-ai-green" />
        </div>
        <h2 className="text-2xl font-bold font-[var(--font-display)] mb-2 text-text-primary">Order Placed!</h2>
        <p className="text-text-secondary mb-6">Thank you for your purchase. You'll receive a confirmation shortly.</p>
        <button onClick={() => navigate('/products')} className="btn-primary cursor-pointer py-2.5 px-6 inline-flex items-center gap-2">
          Continue Shopping <ArrowRight size={14} />
        </button>
      </motion.div>
    </div>
  );

  // Empty cart
  if (items.length === 0) return (
    <div className="min-h-screen pt-24 flex items-center justify-center">
      <div className="text-center">
        <ShoppingBag size={40} className="text-text-muted mx-auto mb-4" />
        <p className="text-text-muted text-lg mb-4">Your cart is empty.</p>
        <button onClick={() => navigate('/products')} className="btn-primary cursor-pointer py-2.5 px-6">Browse Products</button>
      </div>
    </div>
  );

  // OUT OF STOCK GUARD - Block checkout if cart contains out-of-stock items
  if (hasOutOfStock) return (
    <div className="min-h-screen pt-24 flex items-center justify-center px-6">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }} 
        animate={{ scale: 1, opacity: 1 }} 
        className="bg-white border-2 border-red-200 rounded-2xl p-8 max-w-md w-full shadow-xl"
      >
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
          <span className="text-red-600 text-2xl font-bold">!</span>
        </div>
        <h2 className="text-2xl font-bold font-[var(--font-display)] mb-2 text-center text-red-800">Cannot Proceed to Checkout</h2>
        <p className="text-red-700 text-center mb-6">
          Your cart contains out-of-stock items that must be removed first.
        </p>
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
          <p className="text-red-800 text-sm font-semibold mb-2">Out of Stock Items:</p>
          <ul className="space-y-1">
            {outOfStockItems.map(item => (
              <li key={item.product.id} className="text-red-700 text-xs">
                • {item.product.name} × {item.quantity}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => navigate('/products')} 
            className="flex-1 btn-primary cursor-pointer py-3 px-4"
          >
            Continue Shopping
          </button>
          <button 
            onClick={() => navigate(-1)} 
            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-4 rounded-lg font-semibold transition-colors cursor-pointer border-none"
          >
            Back to Cart
          </button>
        </div>
      </motion.div>
    </div>
  );

  return (
    <div className="min-h-screen pt-24 px-6 pb-16">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold font-[var(--font-display)] mb-8 text-text-primary">Checkout</h1>
        <div className="grid md:grid-cols-5 gap-8">
          {/* Form */}
          <form onSubmit={handleSubmit} className="md:col-span-3 space-y-4">
            <h3 className="font-[var(--font-display)] font-semibold mb-2 text-text-primary">Shipping Information</h3>
            <input className="input-field" placeholder="Full Name" required value={form.customerName} onChange={e => setForm({...form, customerName: e.target.value})} />
            <input className="input-field" type="email" placeholder="Email" required value={form.customerEmail} onChange={e => setForm({...form, customerEmail: e.target.value})} />
            <textarea className="input-field min-h-[100px] resize-y" placeholder="Shipping Address" required value={form.shippingAddress} onChange={e => setForm({...form, shippingAddress: e.target.value})} />
            <button type="submit" disabled={submitting} className="w-full btn-primary py-3 text-base cursor-pointer disabled:opacity-50 font-[var(--font-display)] font-semibold">
              {submitting ? 'Placing Order...' : `Place Order — ₹${totalPrice.toFixed(2)}`}
            </button>
          </form>

          {/* Summary */}
          <div className="md:col-span-2">
            <div className="glass-card p-5 space-y-4">
              <h3 className="font-[var(--font-display)] font-semibold text-text-primary">Order Summary</h3>
              {items.map(item => (
                <div key={item.product.id} className="flex justify-between text-sm">
                  <span className="text-text-secondary truncate mr-2">{item.product.name} × {item.quantity}</span>
                  <span className="text-text-primary font-medium flex-shrink-0">₹{(item.product.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <div className="border-t border-glass-border pt-3">
                <div className="flex justify-between font-bold text-lg">
                  <span className="text-text-primary">Total</span>
                  <span className="glow-text">₹{totalPrice.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
