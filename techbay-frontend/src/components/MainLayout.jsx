/**
 * MainLayout.jsx — TechBay Layout Shell
 * ──────────────────────────────────────
 * Wraps all pages with the persistent UI:
 * - Navbar (sticky header)
 * - CartDrawer (slide-in overlay)
 * - AIAssistantWidget (floating chat)
 * - Content area
 * 
 * No particle background — clean light theme.
 */
import Navbar from './Navbar';
import CartDrawer from './CartDrawer';
import AIAssistantWidget from './AIAssistantWidget';

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen bg-bg">
      <Navbar />
      <CartDrawer />
      <AIAssistantWidget />
      <main>{children}</main>
    </div>
  );
}
