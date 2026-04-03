# 🛒 TechBay - AI-Powered E-Commerce Platform

**TechBay** is a modern, full-stack e-commerce platform specializing in technology products with intelligent AI-driven recommendations. Built with React, Spring Boot, and Flask, it delivers a seamless shopping experience with real-time inventory management and personalized product suggestions.

![TechBay Banner](https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1200&q=80)

---

## ✨ Features Overview

### 🎯 Core Capabilities

#### **For Customers:**
- 🔐 User authentication (login/register)
- 🔍 Advanced product search and filtering
- 📦 Product catalog with infinite scroll
- ⭐ Product ratings and reviews
- 🛒 Shopping cart with persistent storage
- 💳 Secure checkout process
- 📋 Order history tracking
- 🤖 AI-powered product recommendations
- 💬 AI chat assistant for product discovery
- 📱 Fully responsive mobile design

#### **For Administrators:**
- 📊 Dashboard with sales analytics
- 📦 Inventory management (stock updates)
- 📋 Order status management
- 👥 User management
- 📈 Real-time revenue tracking

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    TECHBAY ECOSYSTEM                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────────┐      ┌──────────────────┐            │
│  │   React Frontend │◄────►│  Spring Boot API │            │
│  │   (Port 5173)    │      │   (Port 8080)    │            │
│  │                  │      │                  │            │
│  │  • Product UI    │      │  • REST API      │            │
│  │  • Cart Mgmt     │      │  • Business Logic│            │
│  │  • Checkout      │      │  • Data Access   │            │
│  │  • Admin Panel   │      │  • MySQL DB      │            │
│  └──────────────────┘      └─────────┬────────┘            │
│                                      │                      │
│                              ┌───────▼────────┐            │
│                              │  Flask AI Svc  │            │
│                              │  (Port 5000)   │            │
│                              │                │            │
│                              │  • ML Models   │            │
│                              │  • Recommendations│         │
│                              │  • Similarity  │            │
│                              └────────────────┘            │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
TechBay/
├── techbay-frontend/          # React + Vite frontend
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   │   ├── ProductCard.jsx
│   │   │   ├── CartDrawer.jsx
│   │   │   ├── AIAssistantWidget.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── ...
│   │   ├── pages/             # Application pages
│   │   │   ├── HomePage.jsx
│   │   │   ├── ProductsPage.jsx
│   │   │   ├── CheckoutPage.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   └── ...
│   │   ├── context/           # React Context (state management)
│   │   │   ├── AuthContext.jsx
│   │   │   └── CartContext.jsx
│   │   ├── api/               # API integration layer
│   │   │   └── api.js
│   │   ├── App.jsx            # Root component
│   │   └── main.jsx           # Entry point
│   ├── package.json
│   └── vite.config.js
│
├── techbay-backend/           # Spring Boot backend
│   ├── src/main/java/com/techbay/
│   │   ├── controller/        # REST API endpoints
│   │   │   ├── ProductController.java
│   │   │   ├── OrderController.java
│   │   │   ├── AuthController.java
│   │   │   ├── RecommendController.java
│   │   │   └── ...
│   │   ├── service/           # Business logic
│   │   │   ├── ProductService.java
│   │   │   ├── OrderService.java
│   │   │   └── ...
│   │   ├── repository/        # Data access layer
│   │   │   ├── ProductRepository.java
│   │   │   ├── OrderRepository.java
│   │   │   └── ...
│   │   ├── model/             # JPA entities
│   │   │   ├── Product.java
│   │   │   ├── Order.java
│   │   │   ├── User.java
│   │   │   └── ...
│   │   ├── exception/         # Custom exceptions
│   │   │   └── OutOfStockException.java
│   │   ├── seed/              # Database seeder
│   │   │   └── DataSeeder.java
│   │   └── TechBayApplication.java
│   ├── pom.xml
│   └── application.properties
│
└── techbay-ai/                # Flask AI service
    ├── app.py                 # Main Flask application
    ├── train_model.py         # Model training script
    ├── verify_model.py        # Model validation
    └── requirements.txt       # Python dependencies
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ and npm
- **Java** JDK 17+
- **Maven** 3.8+
- **Python** 3.9+
- **MySQL** 8.0+

### 1. Database Setup

```bash
# Create MySQL database
mysql -u root -p
CREATE DATABASE techbay_db;
EXIT;
```

### 2. Backend Setup (Spring Boot)

```bash
cd techbay-backend

# Configure database connection in application.properties
# Edit these lines:
# spring.datasource.url=jdbc:mysql://localhost:3306/techbay_db
# spring.datasource.username=root
# spring.datasource.password=YOUR_PASSWORD

# Build and run
mvn clean install
mvn spring-boot:run

# Backend will start on http://localhost:8080
```

**Default Users Created:**
| Username | Password | Role |
|----------|----------|------|
| admin | admin123 | ADMIN |
| user | user123 | CUSTOMER |
| demo | demo123 | CUSTOMER |

### 3. Frontend Setup (React)

```bash
cd techbay-frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Frontend will start on http://localhost:5173
```

### 4. AI Service Setup (Flask)

```bash
cd techbay-ai

# Create virtual environment (optional but recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start AI service
python app.py

# AI service will start on http://localhost:5000
```

---

## 🔌 API Documentation

### Authentication APIs

```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "securepass123"
}

Response: User object
```

```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "johndoe",
  "password": "securepass123"
}

Response: User object with role
```

### Product APIs

```http
GET /api/products?page=0&size=20&sort=newest
Response: Page<Product>

GET /api/products/{id}
Response: Product

GET /api/products/category/{slug}?page=0&size=20
Response: Page<Product>

GET /api/products/search?q=laptop&page=0&size=20
Response: Page<Product>
```

### Cart APIs

```http
GET /api/cart/{userId}
Response: List<CartItem>

POST /api/cart
{
  "userId": 1,
  "productId": 5,
  "quantity": 2
}
Response: Updated CartItem

PUT /api/cart/{userId}/{cartItemId}
{
  "quantity": 3
}
Response: Updated CartItem

DELETE /api/cart/{userId}/{cartItemId}
Response: void
```

### Order APIs

```http
POST /api/orders
{
  "userId": 1,
  "customerName": "John Doe",
  "customerEmail": "john@example.com",
  "shippingAddress": "123 Main St",
  "items": [
    {"productId": 5, "quantity": 2},
    {"productId": 10, "quantity": 1}
  ]
}
Response: Order

GET /api/orders/user/{userId}
Response: List<Order>

PUT /api/orders/{id}/status
{
  "status": "SHIPPED"
}
Response: Order
```

### AI Recommendation APIs

```http
POST /api/recommend/similar
{
  "product_id": 5,
  "top_n": 4
}
Response: {
  "recommendations": [Product1, Product2, ...]
}

POST /api/recommend/user
{
  "user_id": 1,
  "top_n": 8
}
Response: {
  "recommendations": [...]
}
```

---

## 🎨 Key Features Deep Dive

### 1. 🤖 AI-Powered Recommendations

TechBay uses **content-based filtering** with TF-IDF vectorization and cosine similarity to provide personalized product recommendations.

**How It Works:**
1. Product features extracted using TF-IDF (name, description, category, price range, rating)
2. Cosine similarity matrix pre-computed for all products
3. When user views/purchases items, system finds most similar products
4. Spring Boot filters out-of-stock items before sending to frontend

**Example Usage:**
```javascript
// Get similar products
const similar = await aiAPI.getSimilar(productId, 4);

// Get personalized recommendations
const recs = await aiAPI.getUserRecs(userId, 8);
```

### 2. 🛒 Smart Shopping Cart

**Features:**
- Persistent cart tied to user account
- Real-time stock validation
- Automatic warnings for out-of-stock items
- Quantity adjustment with instant feedback
- Cart drawer UI for easy access

**Security:**
- Server-side stock validation before order creation
- Transaction rollback if stock insufficient
- Frontend guards at cart and checkout

### 3. 🔐 Authentication & Authorization

**Role-Based Access:**
- **CUSTOMER**: Browse, add to cart, place orders, view order history
- **ADMIN**: Full dashboard access, inventory management, order updates

**Implementation:**
- JWT-free (simple session-based for demo)
- User context stored in localStorage
- Protected routes via React Router guards

### 4. 📊 Admin Dashboard

**Capabilities:**
- View all orders with filtering (Pending/Shipped/Delivered)
- Update order status in real-time
- Manage product inventory (adjust stock levels)
- Revenue analytics and metrics
- Visual charts and statistics

### 5. 💬 AI Chat Assistant

**Features:**
- Natural language product search
- Embedded product cards in chat responses
- Suggestion prompts for common queries
- Floating widget accessible from any page

**Example Queries:**
- "Find gaming laptops under $500"
- "Best noise cancelling headphones"
- "Laptop for video editing"

### 6. 📦 Inventory Management

**Real-Time Stock Control:**
- Database-level stock tracking
- Automatic decrement on order placement
- Prevention of overselling via transactional checks
- Low stock warnings (≤15 items)
- Out-of-stock visual indicators

---

## 🛡️ Security Features

### Stock Validation Pipeline

TechBay implements **5-layer defense** against inventory issues:

1. **Product Display**: Disabled "Add to Cart" button for out-of-stock items
2. **Cart Drawer**: Warning banner + disabled checkout
3. **Checkout Page**: Full-page block with error details
4. **AI Filter**: Spring Boot removes out-of-stock from recommendations
5. **Order Service**: @Transactional validation before order creation

```java
// Backend validation (OrderService.java)
@Transactional
public Order createOrder(Map<String, Object> request) {
    for (each item in cart) {
        Product product = repository.findById(productId);
        
        if (product.getStockQuantity() < requestedQuantity) {
            throw new OutOfStockException("Not enough stock!");
        }
        
        product.setStockQuantity(product.getStockQuantity() - quantity);
    }
    return orderRepository.save(order);
}
```

### Additional Security Measures

- ✅ Server-side input validation
- ✅ SQL injection prevention (JPA/Hibernate)
- ✅ XSS protection (React escaping)
- ✅ CORS configuration
- ✅ Password write-only serialization
- ✅ Role-based route protection

---

## 🧪 Testing

### Manual Testing Scenarios

**1. Order Flow:**
```
Browse Products → Add to Cart → Open Cart → Checkout → 
Enter Details → Place Order → View Confirmation
```

**2. Stock Validation:**
```
Add item to cart → Admin sets stock to 0 → 
Open cart → See warning → Cannot checkout
```

**3. Race Condition:**
```
User A and B both have last item in cart →
A checks out first (succeeds) →
B tries checkout (fails with clear error)
```

**4. Admin Functions:**
```
Login as admin → Access /admin →
View orders → Update status →
Manage inventory → Adjust stock
```

---

## 📊 Database Schema

### Core Tables

**Users:**
```sql
CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('CUSTOMER', 'ADMIN') DEFAULT 'CUSTOMER',
    created_at TIMESTAMP
);
```

**Products:**
```sql
CREATE TABLE products (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    image_url VARCHAR(500),
    stock_quantity INT DEFAULT 100,
    rating DECIMAL(2,1) DEFAULT 4.0,
    category_id BIGINT,
    created_at TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id)
);
```

**Orders:**
```sql
CREATE TABLE orders (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    customer_name VARCHAR(255),
    customer_email VARCHAR(255),
    shipping_address TEXT,
    total DECIMAL(10,2),
    status ENUM('PENDING', 'SHIPPED', 'DELIVERED') DEFAULT 'PENDING',
    created_at TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

**Order Items:**
```sql
CREATE TABLE order_items (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);
```

**Categories:**
```sql
CREATE TABLE categories (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    icon VARCHAR(50)
);
```

---

## 🎯 Technology Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React | 19.2.4 | UI framework |
| Vite | 8.0.1 | Build tool |
| React Router | 7.13.2 | Routing |
| Axios | 1.14.0 | HTTP client |
| Framer Motion | 12.38.0 | Animations |
| Tailwind CSS | 4.2.2 | Styling |
| Lucide React | 1.7.0 | Icons |
| Three.js | 0.183.2 | 3D graphics |

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Spring Boot | 3.2.5 | Web framework |
| Spring Data JPA | - | ORM |
| MySQL Connector | 8.3.0 | Database driver |
| Maven | - | Build tool |
| Java | 17 | Programming language |

### AI Service
| Technology | Version | Purpose |
|------------|---------|---------|
| Flask | 3.0.0 | Web framework |
| Scikit-learn | 1.4.0 | ML library |
| Pandas | 2.2.0 | Data manipulation |
| NumPy | 1.26.4 | Numerical computing |
| TF-IDF | - | Feature extraction |

---

## 🔧 Configuration

### Environment Variables (Optional)

Create `.env` file in `techbay-frontend`:

```env
VITE_API_BASE_URL=http://localhost:8080/api
VITE_AI_BASE_URL=http://localhost:5000/api
```

### application.properties

```properties
# Database Configuration
spring.datasource.url=jdbc:mysql://localhost:3306/techbay_db
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA Settings
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect

# Server Port
server.port=8080
```

---

## 📈 Performance Optimization

### Frontend
- ✅ Code splitting with Vite
- ✅ Lazy loading images
- ✅ Infinite scroll pagination
- ✅ Debounced search
- ✅ Memoized components
- ✅ Intersection Observer for scroll detection

### Backend
- ✅ Pagination for large datasets
- ✅ Indexed database queries
- ✅ Connection pooling (HikariCP)
- ✅ Transaction optimization
- ✅ N+1 query prevention

### AI Service
- ✅ Pre-computed similarity matrices
- ✅ In-memory product cache
- ✅ Efficient TF-IDF vectorization
- ✅ Numpy array operations

---

## 🐛 Troubleshooting

### Common Issues

**1. Backend won't start:**
```
Error: Database connection failed
Solution: Check MySQL is running and credentials in application.properties
```

**2. Frontend can't connect to backend:**
```
Error: CORS policy / Network error
Solution: Ensure backend is running on port 8080 and CORS config is correct
```

**3. AI recommendations not showing:**
```
Error: Connection refused to localhost:5000
Solution: Start Flask app with `python app.py`
```

**4. Database not seeded:**
```
Issue: No products showing
Solution: Backend auto-seeds on first run. Check logs for "Seeding complete"
```

**5. Port already in use:**
```
Error: Address already in use
Solution: Change port in application.properties or kill process on that port
```

---

## 📝 Development Guidelines

### Code Style

**Frontend (JavaScript/JSX):**
- Use functional components with hooks
- Follow ESLint rules
- Use Prettier for formatting
- Component names in PascalCase

**Backend (Java):**
- Follow Spring Boot conventions
- Use dependency injection
- Keep services transactional
- Repository pattern for data access

### Git Workflow

```bash
# Feature branch
git checkout -b feature/new-feature

# Commit changes
git commit -m "feat: add new feature"

# Push and create PR
git push origin feature/new-feature
```

### Commit Message Format

```
feat: Add new feature
fix: Fix bug in checkout
docs: Update README
style: Format code
refactor: Refactor auth logic
test: Add tests
chore: Update dependencies
```

---

## 🚀 Deployment

### Production Checklist

**Frontend:**
```bash
npm run build
# Deploy dist/ to static hosting (Netlify, Vercel, etc.)
```

**Backend:**
```bash
mvn clean package
# Deploy target/techbay-backend-1.0.0.jar to server
java -jar techbay-backend-1.0.0.jar
```

**AI Service:**
```bash
# Use gunicorn for production
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Docker (Future Enhancement)

```dockerfile
# Example Dockerfile for backend
FROM openjdk:17-jdk-slim
WORKDIR /app
COPY target/techbay-backend-1.0.0.jar .
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "techbay-backend-1.0.0.jar"]
```

---

## 📚 Additional Resources

- [SECURITY_AUDIT_REPORT.md](./SECURITY_AUDIT_REPORT.md) - Detailed security audit
- [STOCK_VALIDATION_GUIDE.md](./STOCK_VALIDATION_GUIDE.md) - Stock validation reference
- [React Documentation](https://react.dev)
- [Spring Boot Guides](https://spring.io/guides)
- [Flask Documentation](https://flask.palletsprojects.com)

---

## 👥 Team & Contributing

**Current Maintainers:**
- Backend Lead: [Your Name]
- Frontend Lead: [Team Member]
- AI/ML Engineer: [Team Member]

**Contributing Guidelines:**
1. Fork the repository
2. Create feature branch
3. Make changes
4. Test thoroughly
5. Submit pull request

---

## 📄 License

This project is proprietary software. All rights reserved.

---

## 🙏 Acknowledgments

- Product images from Unsplash
- Icons by Lucide
- UI inspiration from modern e-commerce platforms
- Built with ❤️ by the TechBay team

---

## 📞 Support

For issues or questions:
- Create an issue on GitHub
- Contact: support@techbay.com
- Documentation: See `/docs` folder

---

**Last Updated:** April 3, 2026  
**Version:** 1.0.0  
**Status:** Production Ready ✅
