const fs = require('fs');
const path = require('path');
const dir = 'c:/Users/Prabhat/Desktop/TechBay/techbay-frontend/src';
const globs = [
  'pages/ProductsPage.jsx',
  'pages/ProductDetailPage.jsx',
  'pages/OrdersPage.jsx',
  'pages/HomePage.jsx',
  'pages/CheckoutPage.jsx',
  'pages/AdminDashboard.jsx',
  'components/SidebarFilter.jsx',
  'components/ProductCard.jsx',
  'components/Navbar.jsx'
];

globs.forEach(f => {
  const fp = path.join(dir, f);
  if (!fs.existsSync(fp)) return;
  let content = fs.readFileSync(fp, 'utf8');
  
  // Revert JSX injection breaks
  content = content.replace(/₹\{/g, '${');
  content = content.replace(/₹\(/g, '$('); // just in case
  
  fs.writeFileSync(fp, content);
  console.log('Fixed', f);
});
