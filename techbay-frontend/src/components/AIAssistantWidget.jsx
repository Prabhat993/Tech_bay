import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { productAPI, aiAPI } from '../api/api';
import ProductCard from './ProductCard';
import { useAuth } from '../context/AuthContext';
import { Sparkles, X, Send, ChevronRight } from 'lucide-react';

const INITIAL_MESSAGE = { 
  type: 'ai', 
  text: 'Hi! I\'m your TechBay AI assistant. Ask me anything — "Find gaming laptops under $500" or "Best headphones for music".' 
};

export default function AIAssistantWidget() {
  const { user } = useAuth(); // Hook into Auth context to reset on user change
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);

  const suggestions = [
    "Find running shoes under $150",
    "Best noise cancelling headphones",
    "Laptop for video editing",
    "Gaming accessories under $100"
  ];

  // BUG FIX 2: Clear chat history whenever the logged-in user changes (or logs out)
  useEffect(() => {
    setMessages([INITIAL_MESSAGE]);
    setIsOpen(false);
  }, [user]);

  // Listen for Navbar "Ask AI" button
  useEffect(() => {
    const handler = () => setIsOpen(true);
    window.addEventListener('open-ai-assistant', handler);
    return () => window.removeEventListener('open-ai-assistant', handler);
  }, []);

  // Auto-scroll to latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const searchAndRespond = async (query) => {
    setIsTyping(true);
    try {
      const searchRes = await productAPI.search(query, 0, 6);
      const products = searchRes.data.content || [];

      if (products.length > 0) {
        setMessages(prev => [...prev, {
          type: 'ai',
          text: `I found ${products.length} product${products.length > 1 ? 's' : ''} matching "${query}":`,
          products: products.slice(0, 4),
        }]);
      } else {
        setMessages(prev => [...prev, {
          type: 'ai',
          text: `I couldn't find products matching "${query}". Try keywords like "laptop", "headphones", or "keyboard".`
        }]);
      }
    } catch {
      setMessages(prev => [...prev, {
        type: 'ai',
        text: 'Sorry, I\'m having trouble connecting to the product database. Please try again.'
      }]);
    }
    setIsTyping(false);
  };

  const handleSend = async (e) => {
    e?.preventDefault();
    const query = input.trim();
    if (!query) return;
    setMessages(prev => [...prev, { type: 'user', text: query }]);
    setInput('');
    await searchAndRespond(query);
  };

  const handleSuggestionClick = (suggestion) => {
    setMessages(prev => [...prev, { type: 'user', text: suggestion }]);
    searchAndRespond(suggestion);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-ai text-white flex items-center justify-center shadow-lg hover:shadow-xl hover:bg-ai-hover transition-all cursor-pointer border-none"
        aria-label="Open AI Assistant"
      >
        <Sparkles size={24} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-24 right-6 z-50 w-[360px] md:w-[420px] bg-white border border-border rounded-2xl overflow-hidden flex flex-col shadow-2xl"
            style={{ height: '540px' }}
          >
            <div className="p-4 flex items-center justify-between border-b border-border bg-bg-alt">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-ai-light flex items-center justify-center text-ai">
                  <Sparkles size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-text text-sm font-[var(--font-display)]">TechBay AI</h3>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-ai" />
                    <p className="text-ai text-[10px] uppercase tracking-wider font-semibold">Online</p>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-text-muted hover:text-text transition-colors border-none bg-transparent cursor-pointer p-1.5 hover:bg-bg-alt rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-bg-alt/50">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className="max-w-[90%]">
                    <div
                      className={`p-3 text-sm leading-relaxed ${
                        msg.type === 'user'
                          ? 'bg-primary text-white rounded-2xl rounded-br-md shadow-sm'
                          : 'bg-white border border-border text-text rounded-2xl rounded-bl-md shadow-sm'
                      }`}
                    >
                      {msg.text}
                    </div>

                    {msg.products && msg.products.length > 0 && (
                      <div className="mt-2 space-y-2">
                        {msg.products.map(product => (
                          <ProductCard
                            key={product.id}
                            product={product}
                            compact={true}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white border border-border p-3 rounded-2xl rounded-bl-md shadow-sm flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-ai animate-pulse" />
                    <span className="w-2 h-2 rounded-full bg-ai animate-pulse" style={{ animationDelay: '0.2s' }} />
                    <span className="w-2 h-2 rounded-full bg-ai animate-pulse" style={{ animationDelay: '0.4s' }} />
                  </div>
                </div>
              )}

              {messages.length === 1 && !isTyping && (
                <div className="flex flex-col gap-1.5 mt-auto pt-4">
                  <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider ml-1">Try asking</span>
                  {suggestions.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => handleSuggestionClick(s)}
                      className="text-left py-2.5 px-3 bg-white border border-border rounded-xl text-xs text-text-secondary hover:border-ai hover:text-ai hover:shadow-sm transition-all flex items-center justify-between cursor-pointer"
                    >
                      {s}
                      <ChevronRight size={12} />
                    </button>
                  ))}
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="p-3 bg-white border-t border-border">
              <form onSubmit={handleSend} className="relative flex items-center">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask anything..."
                  className="w-full bg-bg-alt border border-border focus:border-ai focus:ring-2 focus:ring-ai-light rounded-xl py-2.5 px-4 outline-none text-sm text-text transition-all pr-12 placeholder:text-text-muted"
                  disabled={isTyping}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isTyping}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-ai text-white border-none rounded-lg cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed hover:bg-ai-hover transition-colors"
                >
                  <Send size={14} />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
