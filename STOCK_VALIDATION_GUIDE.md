# 🛡️ TechBay Stock Validation - Quick Reference

## 🔴 CRITICAL: How Stock Validation Works

### User Journey with Validation

```
User Browses → Sees Product (stock shown) → Adds to Cart → Opens Cart → Tries Checkout
     ↓                  ↓                        ↓              ↓            ↓
  Database         Frontend check           Frontend       Frontend     BACKEND
  Query OK         passes (stock>0)        cart OK       blocks if    TRANSACTION
                                              ↓           out of        CHECK
                                          stock=0       stock         FAILS
                                                                      ↓
                                                                  Exception
                                                                  thrown to
                                                                   frontend
```

---

## 📍 Where Validation Happens (5 Layers)

### Layer 1️⃣: Product Display (Frontend)
**File:** `ProductCard.jsx`
```javascript
// Button disabled when stock = 0
disabled={product.stockQuantity === 0}
className={stock === 0 ? 'grayed-out' : 'green-button'}
```
**Purpose:** Prevent adding out-of-stock items to cart

---

### Layer 2️⃣: Cart Drawer (Frontend)
**File:** `CartDrawer.jsx`
```javascript
// Check if any cart items are out of stock
const hasOutOfStock = items.some(item => item.product.stockQuantity === 0);

// Show warning UI
{hasOutOfStock && (
  <div className="red-warning-box">
    Out of Stock Items Detected
    Please remove these items to proceed
  </div>
)}

// Disable checkout button
<button disabled={hasOutOfStock}>
  {hasOutOfStock ? 'Remove Out of Stock Items' : 'Checkout'}
</button>
```
**Purpose:** Warn users before they reach checkout

---

### Layer 3️⃣: Checkout Page (Frontend)
**File:** `CheckoutPage.jsx`
```javascript
// Block entire page if out-of-stock items detected
if (hasOutOfStock) return (
  <ErrorPage>
    Cannot Proceed to Checkout
    List of out-of-stock items
    Buttons: "Continue Shopping" or "Back to Cart"
  </ErrorPage>
);
```
**Purpose:** Final frontend gate before backend call

---

### Layer 4️⃣: AI Recommendations (Backend)
**File:** `RecommendController.java`
```java
// Filter AI suggestions before sending to frontend
List<Product> authenticProducts = productRepository.findByIdInAndStockQuantityGreaterThan(
    aiIds,  // IDs from Python AI
    0       // Only in-stock items
);
```
**Purpose:** Never show out-of-stock recommendations to users

---

### Layer 5️⃣: Order Creation (Backend) - 🔒 MOST IMPORTANT
**File:** `OrderService.java`
```java
@Transactional
public Order createOrder(Map<String, Object> request) {
    for (each item in cart) {
        Product product = repository.findById(productId);
        
        // CRITICAL SECURITY CHECK
        if (product.getStockQuantity() < requestedQuantity) {
            throw new OutOfStockException(
                "Product [" + product.getName() + 
                "] only has [" + product.getStockQuantity() + 
                "] items left in stock."
            );
        }
        
        // Decrement stock ONLY after validation passes
        product.setStockQuantity(product.getStockQuantity() - quantity);
    }
    
    // Save order only if ALL validations pass
    return orderRepository.save(order);
}
```
**Purpose:** Atomic transaction - either entire order succeeds or completely rolls back

---

## 🧪 Testing Scenarios

### ✅ Test Case 1: Normal Flow
1. Product has stock = 10
2. User adds to cart
3. User checks out
4. **Expected:** Order succeeds, stock becomes 9

### ✅ Test Case 2: Insufficient Stock
1. Product has stock = 2
2. User tries to order quantity = 3
3. **Expected:** Exception thrown, order fails, user sees error message

### ✅ Test Case 3: Race Condition
1. Product has stock = 1
2. User A and User B both have item in cart
3. User A checks out first → succeeds
4. User B tries to check out
5. **Expected:** User B's order fails with clear error message

### ✅ Test Case 4: Stale Cart
1. User adds item to cart (stock = 5)
2. Admin reduces stock to 0
3. User opens cart
4. **Expected:** Red warning appears, checkout button disabled

### ✅ Test Case 5: AI Recommendation
1. AI suggests products based on old data
2. Some suggested products now out of stock
3. **Expected:** Spring Boot filters them out, user never sees them

---

## 🚨 Error Messages Users See

### Scenario: Trying to order more than available stock
```
Error: Product [Gaming Laptop Pro] only has [2] items left in stock.
```

### Scenario: Cart contains out-of-stock items
```
Cart Drawer Warning:
⚠️ Out of Stock Items Detected
[Gaming Laptop Pro, Wireless Mouse]
Please remove these items to proceed with checkout.
```

### Scenario: Reaching checkout with out-of-stock items
```
Checkout Page Block:
🚫 Cannot Proceed to Checkout
Your cart contains out-of-stock items that must be removed first.

Out of Stock Items:
• Gaming Laptop Pro × 1
• Wireless Mouse × 2

[Continue Shopping] [Back to Cart]
```

---

## 🔧 Developer Cheat Sheet

### How to check stock in code:

**Java (Backend):**
```java
if (product.getStockQuantity() < requestedQuantity) {
    throw new OutOfStockException("Not enough stock");
}
```

**JavaScript/React (Frontend):**
```javascript
// Check single product
const isOutOfStock = product.stockQuantity === 0;

// Check entire cart
const hasOutOfStock = cartItems.some(item => item.product.stockQuantity === 0);
```

### How to disable buttons:

**React:**
```jsx
<button 
  disabled={product.stockQuantity === 0}
  className={isOutOfStock ? 'gray-button' : 'green-button'}
>
  {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
</button>
```

### How to filter recommendations:

**Spring Boot Repository:**
```java
// Custom query method
List<Product> findByIdInAndStockQuantityGreaterThan(List<Long> ids, Integer minStock);

// Usage
repository.findByIdInAndStockQuantityGreaterThan(aiProductIds, 0);
```

---

## 📊 Database Schema Reference

### Products Table
```sql
CREATE TABLE products (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2),
    stock_quantity INT DEFAULT 100,  -- ← THIS IS THE KEY COLUMN
    rating DECIMAL(2,1),
    image_url VARCHAR(500),
    category_id BIGINT,
    created_at TIMESTAMP
);
```

### Key Queries:
```sql
-- Check stock for single product
SELECT stock_quantity FROM products WHERE id = ?;

-- Get multiple products with stock filter
SELECT * FROM products 
WHERE id IN (?, ?, ?) 
AND stock_quantity > 0;

-- Update stock (after order)
UPDATE products 
SET stock_quantity = stock_quantity - ? 
WHERE id = ?;
```

---

## 🎯 Best Practices

### DO ✅:
- Always validate stock server-side BEFORE creating order
- Use @Transactional for atomic operations
- Provide clear error messages to users
- Filter AI recommendations in Spring Boot (not Python)
- Check stock at multiple frontend touchpoints

### DON'T ❌:
- Trust frontend-only validation
- Rely on cached stock values
- Let Python AI decide what's in stock
- Allow checkout to proceed with warnings only
- Hide stock errors from users

---

## 🔍 Debugging Tips

### If orders are failing unexpectedly:
1. Check MySQL: `SELECT stock_quantity FROM products WHERE id = ?;`
2. Review logs for `OutOfStockException` stack traces
3. Verify cart quantities match user intent

### If users complain about cart issues:
1. Check browser console for JavaScript errors
2. Verify cart items have `product.stockQuantity` property
3. Test cart drawer warning logic

### If AI shows wrong products:
1. Check Spring Boot filtering in `RecommendController`
2. Verify repository method includes `AND stock_quantity > 0`
3. Confirm Python AI is still running on port 5000

---

## 📞 Quick Escalation Guide

| Issue Type | Severity | Action |
|------------|----------|--------|
| Orders failing for in-stock items | 🔴 Critical | Check database connection, verify stock queries |
| Users bypassing checkout guards | 🟠 High | Review frontend code, test manually |
| AI showing out-of-stock items | 🟡 Medium | Check RecommendController filter |
| Cart warnings not appearing | 🟡 Medium | Verify CartDrawer.jsx implementation |

---

**Last Updated:** April 3, 2026  
**Maintained By:** Backend Architecture Team
