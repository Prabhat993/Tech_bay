import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { orderAPI } from '../api/api';
import { motion } from 'framer-motion';
import { Package, Clock, Truck, CheckCircle, AlertCircle, ShoppingBag } from 'lucide-react';
import { Navigate } from 'react-router-dom';

export default function OrdersPage() {
  const { user, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // STRICT DATA ISOLATION: We strictly bind the fetching to the logged-in user context.
    if (isAuthenticated && user?.id) {
      orderAPI.getUserOrders(user.id)
        .then(res => {
          setOrders(res.data || []);
          setLoading(false);
        })
        .catch(err => {
          console.error("Failed to fetch orders:", err);
          setError("Unable to load your orders at this time.");
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [user, isAuthenticated]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const getStatusConfig = (status) => {
    switch (status?.toUpperCase()) {
      case 'PENDING':
        return { color: 'bg-yellow-50 text-yellow-700 border-yellow-200', icon: <Clock size={14} /> };
      case 'SHIPPED':
      case 'ON_WAY':
        return { color: 'bg-blue-50 text-blue-700 border-blue-200', icon: <Truck size={14} /> };
      case 'DELIVERED':
        return { color: 'bg-green-50 text-green-700 border-green-200', icon: <CheckCircle size={14} /> };
      default:
        return { color: 'bg-gray-50 text-gray-700 border-gray-200', icon: <AlertCircle size={14} /> };
    }
  };

  return (
    <div className="min-h-screen bg-bg-alt py-12 px-4 md:px-6">
      <div className="max-w-[800px] mx-auto">
        <div className="mb-8 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center text-primary">
            <Package size={20} />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-[var(--font-display)] text-text">My Orders</h1>
            <p className="text-sm text-text-muted">Track and manage your recent purchases</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-2 text-sm shadow-sm">
            <AlertCircle size={18} /> {error}
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white border border-border p-12 rounded-2xl text-center shadow-sm">
            <ShoppingBag size={48} className="mx-auto text-border mb-4" />
            <h2 className="text-xl font-bold text-text mb-2 font-[var(--font-display)]">No orders yet</h2>
            <p className="text-text-secondary mb-6 text-sm">When you buy items, they will appear here.</p>
            <a href="/products" className="btn-primary py-2 px-6 no-underline inline-block rounded-lg text-sm">Start Shopping</a>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order, idx) => {
              const statusConfig = getStatusConfig(order.status);
              const date = new Date(order.createdAt).toLocaleDateString(undefined, {
                year: 'numeric', month: 'short', day: 'numeric'
              });

              return (
                <motion.div 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  key={order.id} 
                  className="bg-white border border-border rounded-2xl overflow-hidden shadow-sm hover:border-primary-light transition-colors"
                >
                  {/* Order Header / Card Top */}
                  <div className="bg-bg py-4 px-6 border-b border-border flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-8 items-center">
                      <div>
                        <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider block mb-0.5">Order Placed</span>
                        <span className="text-sm font-medium text-text">{date}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider block mb-0.5">Total</span>
                        <span className="text-sm font-bold text-text">₹{Number(order.total).toFixed(2)}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider block mb-0.5">Order #</span>
                        <span className="text-sm font-medium text-text">TB-00{order.id}</span>
                      </div>
                    </div>
                    <div className="flex">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold border uppercase tracking-wide ${statusConfig.color}`}>
                        {statusConfig.icon}
                        {order.status || 'PENDING'}
                      </span>
                    </div>
                  </div>

                  {/* Order Items List */}
                  <div className="p-6">
                    <div className="space-y-4">
                      {order.items?.map(item => (
                        <div key={item.id} className="flex flex-col sm:flex-row items-start sm:items-center gap-4 py-3 border-b border-border last:border-0 last:pb-0">
                          <div className="w-16 h-16 bg-bg-alt rounded-xl border border-border flex-shrink-0 flex items-center justify-center p-2 overflow-hidden shadow-sm">
                            <img 
                              src={item.product?.imageUrl || `https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=200&q=80`} 
                              alt={item.product?.name} 
                              className="w-full h-full object-contain mix-blend-multiply"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-bold text-text font-[var(--font-display)] truncate">{item.product?.name}</h4>
                            <p className="text-xs font-medium text-text-secondary mt-1">Qty: {item.quantity}</p>
                          </div>
                          <div className="text-right sm:w-24">
                            <span className="text-sm font-bold text-text">₹{(Number(item.price) * item.quantity).toFixed(2)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
