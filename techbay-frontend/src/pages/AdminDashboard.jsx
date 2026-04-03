import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { adminAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  Package, ShoppingBag, Loader2,
  Clock, Truck, CheckCircle2, DollarSign, ChevronDown, Save, AlertCircle
} from 'lucide-react';

export default function AdminDashboard() {
  const { isAdmin, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  const [activeView, setActiveView] = useState('Orders');
  
  // Orders State
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  // Inventory State
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [stockEdits, setStockEdits] = useState({});
  const [savingStockId, setSavingStockId] = useState(null);

  // Guard: redirect non-admin
  useEffect(() => {
    if (!isAuthenticated || !isAdmin) { navigate('/login'); return; }
    loadOrders();
    loadProducts();
  }, [isAuthenticated, isAdmin]);

  const loadOrders = async () => {
    try {
      const res = await adminAPI.getAllOrders();
      setOrders(res.data);
    } catch (err) { console.error(err); }
    setLoadingOrders(false);
  };

  const loadProducts = async () => {
    try {
      const res = await adminAPI.getAllProducts();
      setProducts(res.data);
      // Initialize stock edit tracker
      const edits = {};
      res.data.forEach(p => { edits[p.id] = p.stockQuantity; });
      setStockEdits(edits);
    } catch (err) { console.error(err); }
    setLoadingProducts(false);
  };

  const updateStatus = async (orderId, status) => {
    setUpdatingId(orderId);
    try {
      await adminAPI.updateOrderStatus(orderId, status);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    } catch (err) { console.error(err); }
    setUpdatingId(null);
  };

  const saveStock = async (productId) => {
    setSavingStockId(productId);
    try {
      const newStock = parseInt(stockEdits[productId], 10);
      if (isNaN(newStock) || newStock < 0) throw new Error("Invalid stock");
      await adminAPI.updateProductStock(productId, newStock);
      // Visually update the main products list
      setProducts(prev => prev.map(p => p.id === productId ? { ...p, stockQuantity: newStock } : p));
    } catch (err) { 
      console.error(err); 
      // Revert edit to actual
      const actual = products.find(p => p.id === productId)?.stockQuantity || 0;
      setStockEdits(prev => ({ ...prev, [productId]: actual }));
    }
    setSavingStockId(null);
  };

  const filteredOrders = filter === 'ALL' ? orders : orders.filter(o => o.status === filter);
  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'PENDING').length,
    shipped: orders.filter(o => o.status === 'SHIPPED').length,
    delivered: orders.filter(o => o.status === 'DELIVERED').length,
    revenue: orders.reduce((s, o) => s + Number(o.total || 0), 0),
  };

  const navItems = [
    { icon: Package, label: 'Orders' },
    { icon: ShoppingBag, label: 'Inventory' },
  ];

  const statCards = [
    { label: 'Total Orders', value: stats.total, icon: Package, color: 'text-[#1E3A5F]' },
    { label: 'Pending', value: stats.pending, icon: Clock, color: 'text-yellow-600' },
    { label: 'Shipped', value: stats.shipped, icon: Truck, color: 'text-blue-600' },
    { label: 'Delivered', value: stats.delivered, icon: CheckCircle2, color: 'text-green-600' },
    { label: 'Revenue', value: `₹${stats.revenue.toFixed(2)}`, icon: DollarSign, color: 'text-[#FF6B35]' },
  ];

  return (
    <div className="min-h-screen pt-20 flex bg-gray-50">
      {/* ─── SIDEBAR ─── */}
      <motion.aside
        initial={{ x: -40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="w-60 flex-shrink-0 border-r border-gray-200 p-5 hidden lg:block bg-white"
        style={{ minHeight: 'calc(100vh - 5rem)' }}
      >
        <h3 className="font-[var(--font-display)] font-bold text-xs uppercase tracking-widest text-gray-500 mb-5 px-3">
          Admin Panel
        </h3>
        <nav className="space-y-1">
          {navItems.map(item => (
            <button
              key={item.label}
              onClick={() => setActiveView(item.label)}
              className={`w-full text-left px-3 py-2.5 text-sm flex items-center gap-2.5 transition-colors cursor-pointer border-none rounded-lg ${
                activeView === item.label 
                  ? 'bg-blue-50 text-blue-700 font-semibold' 
                  : 'text-gray-600 hover:bg-gray-100 bg-white'
              }`}
            >
              <item.icon size={16} /> {item.label}
            </button>
          ))}
        </nav>
      </motion.aside>

      {/* ─── MAIN CONTENT ─── */}
      <div className="flex-1 p-6 lg:p-8 overflow-x-auto">
        <h1 className="text-2xl font-bold font-[var(--font-display)] mb-6 text-gray-900">{activeView} Management</h1>

        {activeView === 'Orders' && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-2">
              {statCards.map((stat, i) => (
                <div key={stat.label} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <stat.icon size={14} className="text-gray-400" />
                    <span className="text-gray-500 text-xs font-semibold uppercase tracking-wider">{stat.label}</span>
                  </div>
                  <div className={`text-xl font-bold font-[var(--font-display)] ${stat.color}`}>
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 flex-wrap mb-2">
              {['ALL', 'PENDING', 'SHIPPED', 'DELIVERED'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 text-sm cursor-pointer rounded-lg border transition-colors font-medium ${
                    filter === f 
                      ? 'bg-blue-50 text-blue-700 border-blue-200' 
                      : 'bg-white text-gray-600 hover:bg-gray-50 border-gray-200'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {/* Orders Table */}
            {loadingOrders ? (
              <div className="flex justify-center py-16">
                <Loader2 className="animate-spin text-blue-600" size={28} />
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-xl p-12 text-center shadow-sm">
                <Package size={36} className="text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No orders found.</p>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 bg-gray-50 border-b border-gray-200 text-xs text-gray-500 font-bold uppercase tracking-wider">
                  <div className="col-span-1">ID</div>
                  <div className="col-span-2">Customer</div>
                  <div className="col-span-3">Address</div>
                  <div className="col-span-2">Items</div>
                  <div className="col-span-1">Total</div>
                  <div className="col-span-1">Status</div>
                  <div className="col-span-2">Action</div>
                </div>

                {filteredOrders.map((order, i) => (
                  <div key={order.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 px-6 py-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 items-center">
                    <div className="col-span-1"><span className="text-gray-500 text-sm font-mono">#{order.id}</span></div>
                    <div className="col-span-2">
                      <p className="text-gray-900 text-sm font-medium truncate">{order.customerName || 'N/A'}</p>
                      <p className="text-gray-500 text-xs truncate">{order.customerEmail}</p>
                    </div>
                    <div className="col-span-3"><p className="text-gray-600 text-xs truncate">{order.shippingAddress || '—'}</p></div>
                    <div className="col-span-2"><span className="text-gray-600 text-sm">{order.items?.length || 0} items</span></div>
                    <div className="col-span-1"><span className="text-gray-900 font-bold text-sm">₹{Number(order.total || 0).toFixed(2)}</span></div>
                    <div className="col-span-1">
                      <span className={`inline-block text-[10px] px-2 py-0.5 font-bold uppercase tracking-wider rounded-md border ${
                        order.status === 'PENDING' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                        order.status === 'SHIPPED' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        'bg-green-50 text-green-700 border-green-200'
                      }`}>{order.status}</span>
                    </div>
                    <div className="col-span-2">
                      <div className="relative">
                        <select
                          value={order.status}
                          onChange={(e) => updateStatus(order.id, e.target.value)}
                          disabled={updatingId === order.id}
                          className="w-full bg-white border border-gray-300 text-gray-900 text-sm py-1.5 px-3 rounded-lg outline-none cursor-pointer focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all appearance-none disabled:opacity-50"
                        >
                          <option value="PENDING">Pending</option>
                          <option value="SHIPPED">Shipped</option>
                          <option value="DELIVERED">Delivered</option>
                        </select>
                        <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeView === 'Inventory' && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} className="space-y-6">
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 bg-gray-50 border-b border-gray-200 text-xs text-gray-500 font-bold uppercase tracking-wider">
                <div className="col-span-1">ID</div>
                <div className="col-span-1">Image</div>
                <div className="col-span-3">Name</div>
                <div className="col-span-2">Category</div>
                <div className="col-span-2">Price</div>
                <div className="col-span-3">Current Stock</div>
              </div>

              {loadingProducts ? (
                <div className="flex justify-center py-16">
                  <Loader2 className="animate-spin text-blue-600" size={28} />
                </div>
              ) : products.length === 0 ? (
                <div className="p-12 text-center text-gray-500">No products found.</div>
              ) : (
                products.map((product) => (
                  <div key={product.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 px-6 py-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 items-center">
                    <div className="col-span-1 text-gray-500 text-sm font-mono">#{product.id}</div>
                    <div className="col-span-1">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg p-1 border border-gray-200 overflow-hidden">
                        <img src={product.imageUrl} alt={product.name} className="w-full h-full object-contain mix-blend-multiply" />
                      </div>
                    </div>
                    <div className="col-span-3 text-sm font-semibold text-gray-900 truncate">{product.name}</div>
                    <div className="col-span-2">
                       <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-md border border-gray-200 uppercase tracking-wider font-bold">
                         {product.category?.name}
                       </span>
                    </div>
                    <div className="col-span-2 text-sm font-bold text-gray-900">₹{Number(product.price).toFixed(2)}</div>
                    <div className="col-span-3 flex items-center gap-2">
                      <input 
                        type="number"
                        min="0"
                        value={stockEdits[product.id] ?? ''}
                        onChange={(e) => setStockEdits(prev => ({...prev, [product.id]: e.target.value}))}
                        className="w-20 border border-gray-300 rounded-lg py-1.5 px-3 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 bg-white"
                      />
                      <button 
                        onClick={() => saveStock(product.id)}
                        disabled={savingStockId === product.id || parseInt(stockEdits[product.id], 10) === product.stockQuantity}
                        className="flex items-center justify-center gap-1 bg-gray-900 hover:bg-gray-800 disabled:bg-gray-200 disabled:text-gray-400 text-white p-1.5 rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed border-none"
                        aria-label="Save Stock"
                      >
                        {savingStockId === product.id ? <Loader2 size={16} className="animate-spin max-h-4" /> : <Save size={16} className="max-h-4" />}
                      </button>
                      {(product.stockQuantity === 0) && (
                        <AlertCircle size={16} className="text-red-500 ml-1" title="Out of Stock" />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
