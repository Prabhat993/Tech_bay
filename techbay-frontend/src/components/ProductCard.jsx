import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ProductCard({ product, index = 0, onHover, compact = false, className = '' }) {
  const { addToCart } = useCart();
  const [liked, setLiked] = useState(false);
  const fallbackImg = `https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&q=80`;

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

  // ── COMPACT MODE (for AI chat embed) ──
  if (compact) {
    return (
      <div className={`flex gap-3 bg-white border border-gray-200 rounded-xl p-3 hover:shadow-md transition-all ${className}`}>
        <Link to={`/product/${product.id}`} className="flex-shrink-0">
          <div className="w-16 h-16 rounded-lg bg-gray-50 flex items-center justify-center p-1 border border-gray-100">
            <img
              src={product.imageUrl || fallbackImg}
              alt={product.name}
              className="w-full h-full object-contain"
              onError={(e) => { e.target.src = fallbackImg; }}
            />
          </div>
        </Link>
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <Link to={`/product/${product.id}`} className="no-underline">
            <h4 className="text-sm font-semibold text-gray-900 truncate hover:text-[#059669] transition-colors">{product.name}</h4>
          </Link>
          <div className="flex items-center gap-0.5 my-1">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={10} className={i < Math.round(product.rating || 4) ? 'text-amber-400' : 'text-gray-200'} fill={i < Math.round(product.rating || 4) ? 'currentColor' : 'none'} />
            ))}
          </div>
          <div className="flex items-center justify-between mt-0.5">
            <span className="text-[#FF6B35] font-bold text-sm leading-none flex flex-col gap-1">
              <span>₹{Number(product.price).toFixed(2)}</span>
              <span className={`text-[9px] uppercase tracking-wider font-bold ${product.stockQuantity === 0 ? 'text-red-500' : 'text-gray-500'}`}>
                {product.stockQuantity > 0 ? `Stock: ${product.stockQuantity}` : 'Out of Stock'}
              </span>
            </span>
            <button
              onClick={handleAddToCart}
              disabled={product.stockQuantity === 0}
              className={`text-xs px-2.5 py-1.5 rounded-md flex items-center gap-1 cursor-pointer transition-colors font-medium border-none ${
                product.stockQuantity === 0 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-[#059669] hover:bg-[#047857] text-white'
              }`}
            >
              <ShoppingCart size={12} /> {product.stockQuantity === 0 ? 'Out' : 'Add'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── FULL MODE (Beautiful Modern Grid Card) ──
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: (index % 12) * 0.03 }}
      onMouseEnter={() => onHover?.(product.id)}
      className={`bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full border border-gray-100 overflow-hidden group relative ${className}`}
    >
      {/* Heart / Wishlist Toggle */}
      <button
        onClick={handleLike}
        className={`absolute top-4 right-4 z-10 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 border-none cursor-pointer shadow-sm ${
          liked
            ? 'bg-red-50 text-red-500 scale-110'
            : 'bg-white/90 text-gray-400 hover:text-red-500 hover:bg-white'
        }`}
        aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        <Heart size={16} fill={liked ? 'currentColor' : 'none'} className={liked ? 'scale-110 transition-transform' : ''} />
      </button>

      <Link to={`/product/${product.id}`} className="no-underline text-inherit flex-1 flex flex-col">
        
        {/* Product Image Box */}
        <div className="relative aspect-[4/3] w-full bg-gray-50 flex items-center justify-center overflow-hidden p-6">
          <img
            src={product.imageUrl || fallbackImg}
            alt={product.name}
            className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
            onError={(e) => { e.target.src = fallbackImg; }}
            loading="lazy"
          />
          {/* Category Tag */}
          {product.category && (
            <span className="absolute top-4 left-4 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 bg-white/80 backdrop-blur-sm shadow-sm text-gray-600 rounded-lg">
              {product.category.name}
            </span>
          )}
        </div>

        {/* Product Info */}
        <div className="p-5 flex-1 flex flex-col">
          {/* Title */}
          <h3 className="font-semibold text-lg text-gray-900 leading-tight mb-1.5 line-clamp-1 group-hover:text-[#1E3A5F] transition-colors">
            {product.name}
          </h3>
          
          {/* Short description / Brand */}
          <p className="text-sm text-gray-500 mb-3 line-clamp-1">
            {product.brand || product.description || 'Premium Brand'}
          </p>

          {/* Star Rating */}
          <div className="flex items-center gap-0.5 mb-4 mt-auto">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                size={14}
                className={i < Math.round(product.rating || 4) ? 'text-amber-400' : 'text-gray-200'}
                fill={i < Math.round(product.rating || 4) ? 'currentColor' : 'none'}
              />
            ))}
            <span className="text-gray-500 text-xs font-medium ml-1.5">
              {Number(product.rating || 4).toFixed(1)}
            </span>
          </div>

          {/* Action Area: Price + Add Button */}
          <div className="mt-2 text-center">
            {/* Price moved to above button */}
            <div className="flex justify-between items-end mb-3">
              <span className="text-2xl font-bold text-gray-900 border-b-2 border-transparent leading-none">
                ₹{Number(product.price).toFixed(2)}
              </span>
              {product.stockQuantity > 0 && product.stockQuantity <= 15 ? (
                <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-md">
                  Only {product.stockQuantity} left!
                </span>
              ) : product.stockQuantity > 15 ? (
                <span className="text-xs font-bold text-[#059669] bg-[#059669]/10 px-2 py-1 rounded-md">
                  In Stock: {product.stockQuantity}
                </span>
              ) : (
                <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded-md">
                  Out of Stock
                </span>
              )}
            </div>
            
            {/* Full-width primary colored add-to-cart button */}
            <button
              onClick={handleAddToCart}
              disabled={product.stockQuantity === 0}
              className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold transition-all border-none ${
                product.stockQuantity === 0 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none' 
                  : 'bg-[#059669] hover:bg-[#047857] text-white shadow-sm hover:shadow-md cursor-pointer'
              }`}
              aria-label={product.stockQuantity === 0 ? 'Out of stock' : 'Add to cart'}
            >
              <ShoppingCart size={16} />
              {product.stockQuantity === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
