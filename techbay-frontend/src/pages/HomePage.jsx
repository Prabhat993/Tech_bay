/**
 * HomePage.jsx — TechBay Landing
 * ──────────────────────────────
 * Full-featured landing page with:
 * 1. Hero Banner — Large featured product showcase with "Shop Now" CTA
 * 2. HeroSpotlight — Unified "Recommended for You" (updates on mount and hover)
 * 3. Product Grid — Infinite scroll with staggered reveals
 * 4. Sort Tabs — Popularity / Price / Newest
 * 5. SidebarFilter — Left column filtering
 * 
 * DESIGN: Light theme overhaul. Uses universal ProductCard.jsx
 * STATE: Product data from Spring Boot API. AI recs from Python API.
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import ProductCard from '../components/ProductCard';
import SidebarFilter from '../components/SidebarFilter';
import HeroSpotlight from '../components/HeroSpotlight';
import { productAPI, aiAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { ArrowRight, Sparkles, Loader2, Package } from 'lucide-react';

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  
  // UNIFIED AI Recommendations State
  const [aiRecommendations, setAiRecommendations] = useState([]);
  
  const hoverTimeout = useRef(null);
  const [currentHoverId, setCurrentHoverId] = useState(null);
  const loaderRef = useRef(null);
  const { isAuthenticated, user } = useAuth();
  const selectedCategory = searchParams.get('category') || '';
  const [sortBy, setSortBy] = useState('popularity');

  // Initialize — populates universal "Recommended for You" section
  useEffect(() => {
    if (isAuthenticated && user) {
      // Authenticated default: Use past purchases explicitly mapped to their profile
      aiAPI.getUserRecs(user.id)
        .then(r => setAiRecommendations(r.data.recommendations || []))
        .catch(() => {});
    } else {
      // Guest default: fallback to their local browser viewing history
      const viewed = JSON.parse(localStorage.getItem('techbay_viewed') || '[]');
      aiAPI.getRecommendations(viewed)
        .then(r => setAiRecommendations(r.data.recommendations || []))
        .catch(() => {});
    }
  }, [isAuthenticated, user]);

  // Fetch paginated products
  const loadProducts = useCallback(async (pageNum, reset = false) => {
    if (loading) return;
    setLoading(true);
    try {
      let res;
      if (selectedCategory) {
        res = await productAPI.getByCategory(selectedCategory, pageNum, 8);
      } else {
        res = await productAPI.getProducts(pageNum, 8, sortBy === 'price' ? 'price' : sortBy === 'newest' ? 'newest' : 'rating');
      }
      const data = res.data;
      setProducts(prev => reset ? data.content : [...prev, ...data.content.filter(n => !prev.some(p => p.id === n.id))]);
      setHasMore(!data.last);
    } catch (err) {
      console.error('Failed to load products:', err);
    }
    setLoading(false);
  }, [selectedCategory, sortBy, loading]);

  // Reset on filter/sort change
  useEffect(() => {
    setProducts([]);
    setPage(0);
    setHasMore(true);
    loadProducts(0, true);
  }, [selectedCategory, sortBy]);

  // Infinite Scroll Observer
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore && !loading) {
        setPage(prev => prev + 1);
      }
    }, { threshold: 0.1 });
    
    if (loaderRef.current) observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [hasMore, loading]);

  // Load next page when page state changes
  useEffect(() => {
    if (page > 0) loadProducts(page);
  }, [page]);

  // Active State: Swap universal recommendations seamlessly when hovering a new item
  const handleProductHover = (productId) => {
    if (currentHoverId === productId) return;
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    
    hoverTimeout.current = setTimeout(() => {
      setCurrentHoverId(productId);
      aiAPI.getSimilar(productId, 4)
        .then(r => setAiRecommendations(r.data.recommendations || []))
        .catch(() => {});
    }, 300);
  };

  const clearHover = () => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
  };

  return (
    <div className="min-h-screen bg-bg">
      {/* ─── HERO BANNER ─── */}
      <section className="relative overflow-hidden border-b border-border bg-white">
        <div className="max-w-[1400px] mx-auto px-6 py-16 md:py-24">
          <div className="flex flex-col md:flex-row items-center gap-12">
            {/* Left: Text */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="w-full md:w-1/2"
            >
              <div className="inline-flex items-center gap-2 bg-ai-light border border-ai/20 px-3 py-1 rounded-md mb-6">
                <Sparkles size={12} className="text-ai" />
                <span className="text-ai text-xs font-semibold uppercase tracking-wider">AI-Powered Discovery</span>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-[var(--font-display)] text-text leading-[1.1] mb-6">
                The future of
                <br />
                <span className="text-primary">tech shopping</span>
                <br />
                is here.
              </h1>
              <p className="text-text-secondary text-lg mb-8 max-w-md leading-relaxed">
                600+ premium products. AI recommendations that learn your taste. Unmatched quality.
              </p>
              <div className="flex items-center gap-4">
                <Link 
                  to="/products" 
                  className="btn-primary py-3 px-8 text-sm uppercase tracking-wider no-underline inline-flex items-center gap-2 font-[var(--font-display)] font-semibold rounded-lg"
                >
                  Shop Now <ArrowRight size={16} />
                </Link>
                <button
                  onClick={() => window.dispatchEvent(new CustomEvent('open-ai-assistant'))}
                  className="btn-ai text-sm py-3 px-6 cursor-pointer"
                >
                  <Sparkles size={14} /> Ask AI
                </button>
              </div>
            </motion.div>

            {/* Right: Featured Product Image */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', damping: 20, delay: 0.2 }}
              className="w-full md:w-1/2 relative"
            >
              <div className="relative h-[350px] md:h-[450px] bg-bg-alt border border-border rounded-3xl overflow-hidden flex items-center justify-center p-8 shadow-sm">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-light/50 to-transparent pointer-events-none" />
                
                {products.length > 0 ? (
                  <>
                    <motion.img 
                      src={products[0].imageUrl || `https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80`}
                      alt={products[0].name}
                      className="max-w-full max-h-full object-contain drop-shadow-xl"
                      animate={{ y: [0, -8, 0] }}
                      transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                    />
                    <div className="absolute bottom-6 left-6 right-6">
                      <div className="bg-white/90 backdrop-blur-md rounded-2xl p-4 flex items-center justify-between border border-white scroll shadow-lg">
                        <div>
                          <p className="text-text-muted text-[10px] font-bold uppercase tracking-wider mb-1">Featured</p>
                          <h3 className="text-text font-[var(--font-display)] font-bold text-lg line-clamp-1">{products[0].name}</h3>
                          <p className="text-accent font-bold">₹{Number(products[0].price).toFixed(2)}</p>
                        </div>
                        <Link to={`/product/${products[0].id}`} className="btn-primary py-2 px-5 text-sm no-underline rounded-lg">
                          View
                        </Link>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-text-muted flex items-center gap-2">
                    <Loader2 className="animate-spin" size={20} /> Loading...
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── UNIFIED AI RECOMMENDATION SECTION ─── */}
      <section className="border-b border-border bg-bg-alt/50">
        <div className="max-w-[1400px] mx-auto px-6 py-12">
          <HeroSpotlight 
            recommendations={aiRecommendations} 
            title="Recommended for You"
            subtitle="Tailored picks based on your history and current browsing."
          />
        </div>
      </section>

      {/* ─── MAIN SHOP INTERFACE ─── */}
      <section className="py-12 bg-bg-alt">
        <div className="max-w-[1400px] mx-auto px-6 flex flex-col md:flex-row gap-8">
          {/* Left Sidebar */}
          <div className="mt-4 mb-8">
            <SidebarFilter 
              selectedCategory={selectedCategory}
              onCategoryChange={(slug) => {
                if (slug) {
                  setSearchParams({ category: slug });
                } else {
                  setSearchParams({});
                }
              }}
            />
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Title + Sort */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold font-[var(--font-display)] text-text mb-1">Just for you</h2>
              <p className="text-text-muted text-sm flex items-center gap-1.5">
                Tailored picks with <Sparkles size={12} className="text-ai" /> 
                <span className="text-ai font-medium">AI Recommendations</span> based on your preferences
              </p>
            </div>

            {/* Sort Tabs */}
            <div className="mb-8 border-b border-border">
              <div className="flex items-center gap-6 pb-2">
                <span className="text-text-muted text-xs font-bold uppercase tracking-wider">Sort By</span>
                {[
                  { key: 'popularity', label: 'Popularity' },
                  { key: 'price', label: 'Price' },
                  { key: 'newest', label: 'Newest' },
                ].map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setSortBy(tab.key)}
                    className={`text-sm pb-2 -mb-[9px] cursor-pointer border-none bg-transparent transition-colors ${
                      sortBy === tab.key 
                        ? 'text-primary font-bold border-b-2 border-primary' 
                        : 'text-text-secondary hover:text-text'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* UNIVERSAL UI CHANGE: Replaced old FloatingProductCard with new modern ProductCard */}
            {products.length === 0 && !loading ? (
              <div className="bg-white rounded-2xl shadow-sm border border-border p-16 text-center">
                <Package size={40} className="text-border mx-auto mb-4" />
                <h3 className="text-lg font-bold font-[var(--font-display)] text-text mb-2">No products found</h3>
                <p className="text-text-muted text-sm">Try adjusting your filters or search query.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 auto-rows-fr">
                {products.map((product, i) => (
                  <div 
                    key={product.id} 
                    onMouseEnter={() => handleProductHover(product.id)}
                    onMouseLeave={clearHover}
                    className="h-full"
                  >
                    {/* IMPLEMENTATION OF UNIVERSAL ProductCard */}
                    <ProductCard product={product} index={i} className="h-full" />
                  </div>
                ))}
              </div>
            )}

            {/* Loading Skeletons */}
            {loading && (
              <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 ${products.length > 0 ? 'mt-6' : ''}`}>
                {[...Array(products.length === 0 ? 8 : 4)].map((_, i) => (
                  <div key={`skel-${i}`} className="bg-white border border-border rounded-2xl h-[380px] animate-pulse flex flex-col overflow-hidden shadow-sm">
                    <div className="bg-bg-alt h-48 w-full" />
                    <div className="p-4 flex flex-col flex-1 gap-3">
                      <div className="bg-bg-alt h-4 w-3/4 rounded mt-1" />
                      <div className="bg-bg-alt h-3 w-1/2 rounded" />
                      <div className="bg-bg-alt h-8 w-full rounded mt-auto" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Infinite Scroll Trigger */}
            <div ref={loaderRef} className="mt-10 text-center py-6">
              {hasMore ? (
                <div className="inline-flex items-center gap-2 text-primary text-sm font-medium">
                  <Loader2 className="animate-spin" size={16} /> Loading more...
                </div>
              ) : products.length > 0 ? (
                <div className="relative">
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center">
                    <span className="bg-bg-alt px-4 py-1.5 text-text-muted text-xs font-bold uppercase tracking-widest flex items-center gap-2 rounded-full border border-border">
                      <Sparkles size={12} className="text-ai" />
                      You've explored it all
                    </span>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="bg-white border-t border-border px-6 py-12">
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary flex items-center justify-center font-bold text-white text-sm font-[var(--font-display)] rounded-lg">T</div>
            <span className="font-[var(--font-display)] font-bold text-text text-xl tracking-tight">Tech<span className="text-accent">Bay</span></span>
          </div>
          <p className="text-text-muted text-sm font-medium">© 2026 TechBay. AI-Powered E-Commerce Platform.</p>
        </div>
      </footer>
    </div>
  );
}
