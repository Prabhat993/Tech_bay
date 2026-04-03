/**
 * CartDrawer.jsx — TechBay Cart Drawer
 * ─────────────────────────────────────
 * Slide-in drawer from right. Light theme, clean white UI.
 */
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';

export default function CartDrawer() {
  const { items, isOpen, closeCart, removeFromCart, updateQuantity, totalPrice, totalItems } = useCart();
  const navigate = useNavigate();

  // SECURITY GUARD: Check for out-of-stock items
  const hasOutOfStock = items.some(item => item.product.stockQuantity === 0);
  const outOfStockItems = items.filter(item => item.product.stockQuantity === 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeCart} className="fixed inset-0 bg-black/30 z-50" />
          <motion.div
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md z-50 bg-white border-l border-border flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h2 className="font-[var(--font-display)] text-lg font-bold text-text flex items-center gap-2">
                <ShoppingBag size={18} className="text-accent" /> Cart
                <span className="text-text-muted text-sm font-normal">({totalItems})</span>
              </h2>
              <button onClick={closeCart} className="p-2 hover:bg-bg-alt rounded-lg transition-colors cursor-pointer bg-transparent border-none text-text-muted hover:text-text">
                <X size={18} />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {items.length === 0 ? (
                <div className="text-center text-text-muted py-16">
                  <ShoppingBag size={40} className="mx-auto mb-4 text-border" />
                  <p className="text-sm">Your cart is empty</p>
                </div>
              ) : (
                <AnimatePresence>
                  {items.map((item) => (
                    <motion.div key={item.product.id} layout initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                      className="flex gap-3 bg-bg-alt border border-border rounded-xl p-3"
                    >
                      <img src={item.product.imageUrl || `https://picsum.photos/seed/${item.product.id}/100/100`} alt={item.product.name}
                        className="w-16 h-16 rounded-lg object-contain bg-white flex-shrink-0"
                        onError={(e) => { e.target.src = `https://picsum.photos/seed/${item.product.id}/100/100`; }}
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-text truncate">{item.product.name}</h4>
                        <p className="text-accent text-sm font-bold mt-0.5">${Number(item.product.price).toFixed(2)}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                            className="w-6 h-6 flex items-center justify-center bg-white border border-border text-text-secondary hover:border-primary hover:text-primary cursor-pointer transition-colors rounded-md">
                            <Minus size={10} />
                          </button>
                          <span className="text-sm w-6 text-center text-text font-medium">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                            className="w-6 h-6 flex items-center justify-center bg-white border border-border text-text-secondary hover:border-primary hover:text-primary cursor-pointer transition-colors rounded-md">
                            <Plus size={10} />
                          </button>
                        </div>
                      </div>
                      <button onClick={() => removeFromCart(item.product.id)} className="text-text-muted hover:text-red-500 transition-colors self-start cursor-pointer bg-transparent border-none p-1" aria-label="Remove">
                        <Trash2 size={14} />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-5 border-t border-border space-y-4">
                {/* OUT OF STOCK WARNING */}
                {hasOutOfStock && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-red-600 text-xs font-bold">!</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-red-800 text-sm font-semibold mb-1">Out of Stock Items Detected</p>
                      <p className="text-red-700 text-xs mb-2">
                        {outOfStockItems.map(i => i.product.name).join(', ')}
                      </p>
                      <p className="text-red-600 text-xs font-medium">
                        Please remove these items to proceed with checkout.
                      </p>
                    </div>
                  </div>
                )}
                
                <div className="flex justify-between text-lg font-bold">
                  <span className="text-text">Total</span>
                  <span className="text-accent">${totalPrice.toFixed(2)}</span>
                </div>
                <button 
                  onClick={() => { closeCart(); navigate('/checkout'); }} 
                  disabled={hasOutOfStock}
                  className={`w-full py-3 text-base font-[var(--font-display)] font-semibold transition-all ${
                    hasOutOfStock 
                      ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                      : 'btn-primary cursor-pointer'
                  }`}
                >
                  {hasOutOfStock ? 'Remove Out of Stock Items' : 'Checkout'}
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
