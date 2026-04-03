import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import ProductCard from '../components/ProductCard';
import SidebarFilter from '../components/SidebarFilter';
import { productAPI, aiAPI } from '../api/api';
import { Loader2, Search, X, Package, Sparkles } from 'lucide-react';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const observerRef = useRef(null);
  
  // AI Recommendations State
  const [aiRecommendations, setAiRecommendations] = useState([]);
  
  // Dynamic Hover Recommendations State
  const hoverTimeout = useRef(null);
  const [currentHoverId, setCurrentHoverId] = useState(null);
  const [similarProducts, setSimilarProducts] = useState(null);
  const [hoverContext, setHoverContext] = useState(null);

  const selectedCategory = searchParams.get('category') || '';
  const [error, setError] = useState(null);

  // Init: load AI recs for inline banners
  useEffect(() => {
    const viewed = JSON.parse(localStorage.getItem('techbay_viewed') || '[]');
    aiAPI.getRecommendations(viewed)
      .then(r => setAiRecommendations(r.data.recommendations || []))
      .catch(() => {});
  }, []);

  // Sync URL search param to local state
  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    if (urlSearch !== searchQuery) setSearchQuery(urlSearch);
  }, [searchParams]);

  // Hover → update Dynamic AI recs based on hovered product
  const handleProductHover = (product) => {
    if (currentHoverId === product.id) return;
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    
    hoverTimeout.current = setTimeout(() => {
      setCurrentHoverId(product.id);
      setHoverContext(product);
      aiAPI.getSimilar(product.id, 4)
        .then(r => setSimilarProducts(r.data.recommendations || []))
        .catch(() => {});
    }, 350); // Small debounce
  };

  const clearHover = () => {
    // We intentionally don't clear the similarProducts here to let the user move their mouse
    // up to the newly expanded section without it collapsing instantly.
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
  };

  // Fetch products (paginated)
  const loadProducts = useCallback(async (pageNum, reset = false) => {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      let res;
      if (searchQuery) {
        res = await productAPI.search(searchQuery, pageNum, 20);
      } else if (selectedCategory) {
        res = await productAPI.getByCategory(selectedCategory, pageNum, 20);
      } else {
        res = await productAPI.getProducts(pageNum, 20);
      }
      const data = res.data;
      setProducts(prev => reset ? data.content : [...prev, ...data.content]);
      setHasMore(!data.last);
    } catch (err) {
      console.error('Failed to load products:', err);
      setError('Unable to fetch products. Please ensure the backend server is running.');
    }
    setLoading(false);
  }, [searchQuery, selectedCategory, loading]);

  // Reset on filter change
  useEffect(() => {
    setProducts([]);
    setPage(0);
    setHasMore(true);
    setError(null);
    setSimilarProducts(null); // Clear dynamic section on navigation
    loadProducts(0, true);
  }, [selectedCategory, searchQuery]);

  // IntersectionObserver for infinite scroll
  const lastProductRef = useCallback((node) => {
    if (loading || error) return;
    if (observerRef.current) observerRef.current.disconnect();
    observerRef.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore) {
        const nextPage = page + 1;
        setPage(nextPage);
        loadProducts(nextPage);
      }
    }, { threshold: 0.1 });
    if (node) observerRef.current.observe(node);
  }, [loading, hasMore, page, loadProducts, error]);

  return (
    <div className="min-h-screen bg-bg-alt pt-8 px-6 pb-12 relative text-text">
      <div className="max-w-[1400px] mx-auto flex gap-8">
        
        {/* Sidebar */}
        <div className="mt-4 mb-8">
          <SidebarFilter 
            selectedCategory={selectedCategory}
            onCategoryChange={(slug) => {
              if (slug) {
                setSearchParams({ category: slug });
              } else {
                setSearchParams({});
              }
              setSearchQuery('');
            }}
          />
        </div>

        {/* Main Content Area */}
        <div className="flex-1 min-w-0">
          
{/* Removed redundant Search Header since Navbar has a global one */}

          {/* DYNAMIC UI SECTION: Hover-to-Recommend */}
          <AnimatePresence>
            {similarProducts && similarProducts.length > 0 && hoverContext && (
              <motion.div
                initial={{ height: 0, opacity: 0, y: -20 }}
                animate={{ height: 'auto', opacity: 1, y: 0 }}
                exit={{ height: 0, opacity: 0, y: -20 }}
                transition={{ duration: 0.4, ease: [0.04, 0.62, 0.23, 0.98] }}
                className="mb-8 overflow-hidden"
              >
                <div className="bg-ai-light/30 border border-ai/20 rounded-2xl p-6 relative">
                  <div className="absolute top-4 right-4 z-10">
                    <button 
                      onClick={() => setSimilarProducts(null)}
                      className="text-text-muted hover:text-text bg-white border border-border p-1.5 rounded-full shadow-sm cursor-pointer transition-colors"
                      aria-label="Close recommendations"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  <div className="flex items-center gap-2.5 mb-6">
                    <div className="w-8 h-8 rounded-full bg-ai text-white flex items-center justify-center shadow-md">
                      <Sparkles size={14} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-text leading-tight">
                        Because you viewed <span className="text-primary">"{hoverContext.name}"</span>
                      </h3>
                      <p className="text-xs text-text-secondary">Similar products based on your interest.</p>
                    </div>
                  </div>
                  
                  {/* Horizontal Scroll Carousel */}
                  <div className="flex gap-4 overflow-x-auto pb-4 snap-x hide-scrollbar scroll-smooth">
                    {similarProducts.map((p, i) => (
                      <div key={p.id} className="min-w-[200px] md:min-w-[240px] max-w-[240px] snap-start flex-shrink-0">
                        <ProductCard product={p} index={i} compact={true} /> 
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error State */}
          {error && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white border rounded-2xl p-8 text-center border-red-200 mb-6 shadow-sm">
              <X className="w-10 h-10 mx-auto text-red-500 mb-3" />
              <h3 className="text-lg font-semibold mb-2 text-text font-[var(--font-display)]">Connection Error</h3>
              <p className="text-text-secondary mb-4 text-sm">{error}</p>
              <button onClick={() => loadProducts(0, true)} className="btn-primary text-sm py-2 px-6 cursor-pointer">
                Try Again
              </button>
            </motion.div>
          )}

          {/* Empty State */}
          {!loading && !error && products.length === 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white border border-border rounded-2xl p-16 text-center shadow-sm mb-6">
              <Package className="w-12 h-12 text-text-muted mx-auto mb-4" />
              <h3 className="text-lg font-bold font-[var(--font-display)] mb-2 text-text">No products found</h3>
              <p className="text-text-secondary text-sm max-w-md mx-auto">Try adjusting your search or filters.</p>
              {(searchQuery || selectedCategory) && (
                <button 
                  onClick={() => { setSearchQuery(''); setSearchParams({}); }} 
                  className="mt-4 btn-secondary text-sm py-2 px-5 cursor-pointer inline-flex items-center gap-2"
                >
                  <X size={12} /> Clear filters
                </button>
              )}
            </motion.div>
          )}

          {/* Product Grid - Adding pt-2 guarantees clearance from search input */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 auto-rows-fr pt-2">
            {products.map((product, i) => {
              const elements = [
                <div 
                  key={`${product.id}-${i}`} 
                  ref={i === products.length - 1 ? lastProductRef : null} 
                  className="h-full"
                  onMouseEnter={() => handleProductHover(product)}
                  onMouseLeave={clearHover}
                >
                  <ProductCard product={product} index={i % 20} className="h-full" />
                </div>
              ];

              // Inline AI recommendation banner every 12 products
              if ((i + 1) % 12 === 0 && !searchQuery && !selectedCategory) {
                const aiIndex = Math.floor(i / 12);
                if (aiRecommendations.length > aiIndex) {
                  const aiRec = aiRecommendations[aiIndex];
                  elements.push(
                    <div key={`ai-${aiRec.id}-${i}`} className="col-span-1 sm:col-span-2 lg:col-span-3 xl:col-span-4 h-auto min-h-[220px] flex md:flex-row flex-col group relative bg-white border border-border hover:border-ai-light transition-colors shadow-sm rounded-2xl overflow-hidden my-2">
                      <div className="absolute top-4 left-4 z-20">
                        <span className="px-2.5 py-1 bg-ai-light border border-ai/20 text-ai text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 rounded-md">
                          <Sparkles size={10} /> AI Pick
                        </span>
                      </div>
                      
                      <div className="md:w-1/3 min-h-[200px] w-full relative bg-bg flex items-center justify-center p-6 border-b md:border-b-0 md:border-r border-border">
                        <img src={aiRec.imageUrl || aiRec.image_url} alt={aiRec.name} className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-700" />
                      </div>
                      
                      <div className="flex-1 p-6 flex flex-col justify-center relative z-10">
                        <div className="text-text-muted text-[10px] font-bold tracking-wider uppercase mb-1.5">{aiRec.categoryName || aiRec.category_name}</div>
                        <h3 className="text-xl font-bold font-[var(--font-display)] text-text mb-2 leading-tight">{aiRec.name}</h3>
                        <p className="text-text-secondary line-clamp-2 md:line-clamp-3 mb-4 text-sm">{aiRec.description}</p>
                        <div className="flex items-center justify-between mt-auto">
                          <div className="text-xl font-bold text-accent">₹{Number(aiRec.price).toFixed(2)}</div>
                          <a href={`/product/${aiRec.id}`} className="btn-primary py-2 px-6 text-sm no-underline font-[var(--font-display)] rounded-lg">View Details</a>
                        </div>
                      </div>
                    </div>
                  );
                }
              }
              
              return elements;
            })}
          </div>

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

          {/* End of list text */}
          {!hasMore && products.length > 0 && (
            <div className="text-center py-10 mt-6 relative">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-bg-alt px-4 py-1.5 text-text-muted text-xs font-bold uppercase tracking-widest flex items-center gap-2 rounded-full border border-border">
                  <Sparkles size={12} className="text-ai" />
                  You've seen it all
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx global>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
