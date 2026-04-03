/**
 * ProductDetailPage.jsx — Antigravity PDP
 * ────────────────────────────────────────
 * Product detail page with:
 * - Large product image with glass card overlay
 * - Category badge, star rating, price with cyan glow
 * - Quantity selector and Add to Cart
 * - AI Recommendations section at bottom
 * 
 * INTEGRATION: Fetches product by ID from Spring Boot API.
 * Tracks viewed products in localStorage for AI recommendations.
 */
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { productAPI, aiAPI } from '../api/api';
import { useCart } from '../context/CartContext';
import FloatingProductCard from '../components/FloatingProductCard';
import { Star, ShoppingBag, Minus, Plus, Sparkles, ArrowLeft, Loader2 } from 'lucide-react';

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();

  useEffect(() => {
    productAPI.getProduct(id).then(res => {
      setProduct(res.data);
      // Track viewed product for AI
      const viewed = JSON.parse(localStorage.getItem('techbay_viewed') || '[]');
      if (!viewed.includes(Number(id))) {
        viewed.push(Number(id));
        if (viewed.length > 20) viewed.shift();
        localStorage.setItem('techbay_viewed', JSON.stringify(viewed));
      }
      aiAPI.getRecommendations(viewed)
        .then(r => setRecommendations(r.data.recommendations || []))
        .catch(() => {});
    }).catch(() => {});
  }, [id]);

  if (!product) return (
    <div className="min-h-screen pt-24 flex items-center justify-center">
      <Loader2 className="animate-spin text-brand-cyan" size={32} />
    </div>
  );

  const fallbackImg = `https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80`;

  return (
    <div className="min-h-screen pt-24 px-6 pb-16">
      <div className="max-w-6xl mx-auto">
        {/* Back link */}
        <Link to="/products" className="inline-flex items-center gap-1.5 text-text-muted hover:text-brand-cyan text-sm mb-6 no-underline transition-colors">
          <ArrowLeft size={14} /> Back to products
        </Link>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid md:grid-cols-2 gap-10">
          {/* Image */}
          <div className="glass-card overflow-hidden flex items-center justify-center p-8 h-[400px] md:h-[500px]">
            <motion.img
              src={product.imageUrl || fallbackImg}
              alt={product.name}
              className="max-w-full max-h-full object-contain"
              onError={(e) => { e.target.src = fallbackImg; }}
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>

          {/* Details */}
          <div className="space-y-5">
            {product.category && (
              <span className="inline-block px-3 py-1 bg-brand-cyan/10 border border-brand-cyan/20 text-brand-cyan text-xs font-semibold uppercase tracking-wider" style={{ borderRadius: '2px' }}>
                {product.category.name}
              </span>
            )}
            <h1 className="text-3xl md:text-4xl font-bold font-[var(--font-display)] text-text-primary">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-2">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  size={18} 
                  className={i < Math.round(product.rating) ? 'text-brand-orange' : 'text-text-muted/30'}
                  fill={i < Math.round(product.rating) ? 'currentColor' : 'none'}
                />
              ))}
              <span className="text-text-muted text-sm">{Number(product.rating).toFixed(1)}</span>
            </div>

            {/* Price */}
            <div className="text-4xl font-bold glow-text">₹{Number(product.price).toFixed(2)}</div>

            {/* Description */}
            <p className="text-text-secondary leading-relaxed">{product.description}</p>

            {/* Stock */}
            <div className="text-text-muted text-sm">
              Stock: <span className={product.stock > 0 ? 'text-ai-green' : 'text-brand-orange'}>
                {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
              </span>
            </div>

            {/* Quantity + Add to Cart */}
            <div className="flex items-center gap-4 pt-2">
              <div className="flex items-center glass-card overflow-hidden">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))} 
                  className="px-3 py-2.5 hover:bg-glass transition-colors cursor-pointer bg-transparent border-none text-text-primary"
                >
                  <Minus size={14} />
                </button>
                <span className="px-4 py-2.5 text-center min-w-[3rem] font-medium text-text-primary border-x border-glass-border">
                  {quantity}
                </span>
                <button 
                  onClick={() => setQuantity(quantity + 1)} 
                  className="px-3 py-2.5 hover:bg-glass transition-colors cursor-pointer bg-transparent border-none text-text-primary"
                >
                  <Plus size={14} />
                </button>
              </div>
              <button
                onClick={() => addToCart(product, quantity)}
                className="btn-primary flex-1 py-3 text-base cursor-pointer font-[var(--font-display)] font-semibold flex items-center justify-center gap-2"
                disabled={product.stock <= 0}
              >
                <ShoppingBag size={18} />
                Add to Cart — ₹{(Number(product.price) * quantity).toFixed(2)}
              </button>
            </div>
          </div>
        </motion.div>

        {/* AI Recommendations */}
        {recommendations.length > 0 && (
          <section className="mt-16 pt-10 border-t border-glass-border">
            <div className="flex items-center gap-2 mb-6">
              <Sparkles size={18} className="text-ai-green" />
              <h2 className="text-xl font-bold font-[var(--font-display)] text-text-primary">
                <span className="glow-text">AI Recommends</span> For You
              </h2>
            </div>
            <p className="text-text-muted text-sm mb-6">Based on your browsing history</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {recommendations.slice(0, 4).map((rec, i) => (
                <FloatingProductCard
                  key={rec.id}
                  product={{ ...rec, imageUrl: rec.imageUrl || rec.image_url }}
                  index={i}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
