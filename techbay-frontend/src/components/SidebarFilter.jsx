/**
 * SidebarFilter.jsx — TechBay Filter Panel
 * ──────────────────────────────────────────
 * Left sidebar with Category (from API), Price Range, and Brand filters.
 * Collapsible sections with Framer Motion.
 */
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { categoryAPI } from '../api/api';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';

function FilterSection({ title, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-border pb-4 mb-4 last:border-b-0 last:mb-0 last:pb-0">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between text-left bg-transparent border-none cursor-pointer mb-3 p-0">
        <h4 className="text-primary text-xs font-bold uppercase tracking-widest font-[var(--font-display)]">{title}</h4>
        <ChevronDown size={14} className={`text-text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function SidebarFilter({ selectedCategory, onCategoryChange, priceRange, onPriceChange }) {
  const [categories, setCategories] = useState([]);
  const [localPrice, setLocalPrice] = useState(priceRange || [0, 2000]);

  useEffect(() => {
    categoryAPI.getAll().then(res => setCategories(res.data)).catch(() => {});
  }, []);

  const handlePriceCommit = () => { onPriceChange?.(localPrice); };

  return (
    <aside className="w-60 flex-shrink-0 hidden md:block">
      <div className="bg-white border border-border rounded-xl p-5 sticky top-16">
        <div className="flex items-center gap-2 mb-5 pb-4 border-b border-border">
          <SlidersHorizontal size={16} className="text-primary" />
          <h3 className="font-[var(--font-display)] font-bold text-sm text-text">Filters</h3>
        </div>

        <FilterSection title="Category">
          <div className="space-y-0.5">
            <button
              onClick={() => onCategoryChange?.('')}
              className={`w-full text-left px-3 py-2 text-sm transition-all cursor-pointer border-none flex items-center gap-2 rounded-lg ${
                !selectedCategory ? 'bg-primary-light text-primary font-semibold' : 'text-text-secondary hover:text-text hover:bg-bg-alt bg-transparent'
              }`}
            >
              {!selectedCategory && <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />}
              All Products
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => onCategoryChange?.(cat.slug)}
                className={`w-full text-left px-3 py-2 text-sm transition-all cursor-pointer border-none flex items-center gap-2 rounded-lg ${
                  selectedCategory === cat.slug ? 'bg-primary-light text-primary font-semibold' : 'text-text-secondary hover:text-text hover:bg-bg-alt bg-transparent'
                }`}
              >
                {selectedCategory === cat.slug && <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />}
                {cat.name}
              </button>
            ))}
          </div>
        </FilterSection>

        <FilterSection title="Price Range">
          <div className="px-1">
            <input type="range" min="0" max="2000" step="10" value={localPrice[1]}
              onChange={(e) => setLocalPrice([0, Number(e.target.value)])}
              onMouseUp={handlePriceCommit} onTouchEnd={handlePriceCommit}
              className="w-full h-1 bg-border rounded-lg appearance-none cursor-pointer accent-primary"
            />
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs font-medium text-text-muted">₹0</span>
              <span className="text-xs font-medium text-primary">₹{localPrice[1]}</span>
            </div>
          </div>
        </FilterSection>

        <FilterSection title="Brand" defaultOpen={false}>
          <div className="space-y-1">
            {['Apple', 'Samsung', 'Sony', 'Dell', 'Bose', 'Logitech'].map((brand) => (
              <label key={brand} className="flex items-center gap-2.5 cursor-pointer group px-1 py-1">
                <input type="checkbox" className="w-4 h-4 rounded border-border text-primary accent-primary cursor-pointer" />
                <span className="text-sm text-text-secondary group-hover:text-text transition-colors">{brand}</span>
              </label>
            ))}
          </div>
        </FilterSection>
      </div>
    </aside>
  );
}
