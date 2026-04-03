/**
 * FloatingProductCard.jsx — Antigravity Product Card
 * ───────────────────────────────────────────────────
 * Glass card with "antigravity" spring hover animation.
 * 
 * DESIGN: Blends image_0.png structure (heart, stars, title, seller, price)
 * with image_3.png's "Add to Cart" button and image_2.png's layered look.
 * 
 * ANIMATION: Framer Motion spring physics — card lifts on hover with a
 * deepening glow shadow, creating the "floating" antigravity effect.
 * 
 * INTEGRATION: 
 * - onMouseEnter triggers AI recommendation fetch in parent
 * - addToCart dispatches to CartContext
 * - Heart icon for wishlist (visual only, state in CartContext)
 */
import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { motion } from 'framer-motion';

export default function FloatingProductCard({ product, index = 0, className = '' }) {
  const { addToCart } = useCart();
  const [liked, setLiked] = useState(false);
  const fallbackImg = `https://picsum.photos/seed/${product.id}/400/300`;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
  };

  const handleLike = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setLiked(!liked);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: (index % 12) * 0.04, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ 
        y: -6, 
        transition: { type: 'spring', stiffness: 300, damping: 20 } 
      }}
      className={`glass-card overflow-hidden group flex flex-col h-full relative cursor-pointer ${className}`}
      style={{ willChange: 'transform' }}
    >
      {/* Glow border on hover — creates the "floating" effect */}
      <div className="absolute inset-0 rounded-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ boxShadow: '0 8px 40px rgba(0, 229, 255, 0.08), 0 0 0 1px rgba(0, 229, 255, 0.15)' }}
      />

      {/* Heart / Wishlist */}
      <button 
        onClick={handleLike}
        className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all border-none cursor-pointer ${
          liked 
            ? 'bg-brand-orange text-white' 
            : 'bg-void/60 backdrop-blur-sm text-text-muted hover:text-brand-orange hover:bg-void/80'
        }`}
        aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        <Heart size={14} fill={liked ? 'currentColor' : 'none'} />
      </button>

      <Link to={`/product/${product.id}`} className="no-underline text-inherit flex-1 flex flex-col">
        {/* Product Image */}
        <div className="relative overflow-hidden h-48 bg-surface p-4 flex items-center justify-center">
          <img
            src={product.imageUrl || fallbackImg}
            alt={product.name}
            className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-108"
            onError={(e) => { e.target.src = fallbackImg; }}
            loading="lazy"
          />
          {/* Category badge */}
          {product.category && (
            <span className="absolute top-3 left-3 text-[10px] uppercase tracking-wider px-2 py-1 bg-void/70 backdrop-blur-sm text-text-secondary font-semibold border border-glass-border" style={{ borderRadius: '2px' }}>
              {product.category.name}
            </span>
          )}
        </div>
        
        {/* Product Info */}
        <div className="p-4 flex-1 flex flex-col">
          <h3 className="font-[var(--font-display)] font-semibold text-[15px] mb-1 text-text-primary line-clamp-1">
            {product.name}
          </h3>
          <p className="text-[12px] text-text-muted mb-2 line-clamp-1">
            {product.brand || product.description || 'Premium Brand'}
          </p>
          
          {/* Star Rating — orange stars */}
          <div className="flex items-center gap-0.5 mb-3">
            {[...Array(5)].map((_, i) => (
              <Star 
                key={i} 
                size={12} 
                className={i < Math.round(product.rating || 4) ? 'text-brand-orange' : 'text-text-muted/30'}
                fill={i < Math.round(product.rating || 4) ? 'currentColor' : 'none'}
              />
            ))}
            <span className="text-text-muted text-[11px] ml-1.5">
              {Number(product.rating || 4).toFixed(1)}
            </span>
          </div>
          
          {/* Price + Add to Cart */}
          <div className="flex items-center justify-between mt-auto pt-2 border-t border-glass-border">
            <span className="text-text-primary font-bold text-[17px] font-[var(--font-display)]">
              ${Number(product.price).toFixed(2)}
            </span>
            <button 
              onClick={handleAddToCart}
              className="flex items-center gap-1.5 bg-brand-orange/10 hover:bg-brand-orange text-brand-orange hover:text-white border border-brand-orange/20 hover:border-brand-orange px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer"
              style={{ borderRadius: '2px' }}
              aria-label="Add to cart"
            >
              <ShoppingBag size={12} />
              <span className="hidden sm:inline">Add</span>
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
