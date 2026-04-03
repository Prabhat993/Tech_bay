const fs = require('fs');
const path = require('path');

const dir = 'c:/Users/Prabhat/Desktop/TechBay/techbay-frontend/src';
const files = [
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

files.forEach(f => {
  const fp = path.join(dir, f);
  if (!fs.existsSync(fp)) return;
  let content = fs.readFileSync(fp, 'utf8');
  
  content = content.replace(/>\$(?=\{)/g, '>₹');
  content = content.replace(/\s\$(?=\{)/g, ' ₹');
  content = content.replace(/>(\s*)\$/g, '>$1₹');
  content = content.replace(/— \$(?=\{)/g, '— ₹');
  content = content.replace(/Place Order — \$\$\{/g, 'Place Order — ₹${');
  content = content.replace(/`\$\$\{/g, '`₹${');
  content = content.replace(/>\$0</g, '>₹0<');
  content = content.replace(/>\$\{localPrice/g, '>₹{localPrice');

  fs.writeFileSync(fp, content);
  console.log('Fixed', f);
});
