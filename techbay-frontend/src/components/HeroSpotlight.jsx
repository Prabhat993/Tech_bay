/**
 * HeroSpotlight.jsx — TechBay AI Recommendations Section
 * ───────────────────────────────────────────────────────
 * Shows AI-recommended products via shoppable ProductCard components.
 * Updates dynamically when the user hovers products in the grid.
 */
import { motion, AnimatePresence } from 'framer-motion';
import ProductCard from './ProductCard';
import { Sparkles } from 'lucide-react';

export default function HeroSpotlight({ 
  recommendations = [], 
  title = 'Recommended for You',
  subtitle = 'Powered by AI • Updates as you browse'
}) {
  return (
    <section className="w-full">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 rounded-full bg-ai-light flex items-center justify-center">
          <Sparkles size={16} className="text-ai" />
        </div>
        <div>
          <h2 className="text-lg font-bold font-[var(--font-display)] text-text">{title}</h2>
          <p className="text-text-muted text-xs">{subtitle}</p>
        </div>
      </div>

      <div className="relative min-h-[180px]">
        <AnimatePresence mode="popLayout">
          {recommendations.length > 0 ? (
            <motion.div
              key={recommendations.map(r => r.id).join('-')}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4"
            >
              {recommendations.slice(0, 4).map((rec, i) => (
                <motion.div
                  key={rec.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.06 }}
                >
                  <ProductCard product={{ ...rec, imageUrl: rec.imageUrl || rec.image_url }} index={i} />
                </motion.div>
              ))}
            </motion.div>
          ) : (
             <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-bg-alt border border-border rounded-xl p-10 flex items-center justify-center text-center"
            >
              <div>
                <Sparkles size={24} className="text-text-muted mx-auto mb-3" />
                <p className="text-text-muted text-sm">Explore our products to get tailored AI recommendations.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
