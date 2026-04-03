import axios from 'axios';

const API_BASE = 'http://localhost:8080/api';
const AI_BASE = 'http://localhost:8080/api'; // Proxy via Spring Boot

const api = axios.create({ baseURL: API_BASE });

export const productAPI = {
  getProducts: (page = 0, size = 20, sort = 'newest') =>
    api.get(`/products?page=${page}&size=${size}&sort=${sort}`),
  getProduct: (id) => api.get(`/products/${id}`),
  getByCategory: (slug, page = 0, size = 20) =>
    api.get(`/products/category/${slug}?page=${page}&size=${size}`),
  search: (q, page = 0, size = 20) =>
    api.get(`/products/search?q=${q}&page=${page}&size=${size}`),
};

export const categoryAPI = {
  getAll: () => api.get('/categories'),
};

export const cartAPI = {
  getCart: (userId) => api.get(`/cart/${userId}`),
  addToCart: (userId, productId, quantity = 1) =>
    api.post('/cart', { userId, productId, quantity }),
  updateQuantity: (userId, cartItemId, quantity) =>
    api.put(`/cart/${userId}/${cartItemId}`, { quantity }),
  removeFromCart: (userId, cartItemId) => api.delete(`/cart/${userId}/${cartItemId}`),
  clearCart: (userId) => api.delete(`/cart/clear/${userId}`),
};

export const orderAPI = {
  createOrder: (data) => api.post('/orders', data),
  getAllOrders: () => api.get('/orders'),
  getUserOrders: (userId) => api.get(`/orders/user/${userId}`),
  updateStatus: (orderId, status) =>
    api.put(`/orders/${orderId}/status`, { status }),
};

export const authAPI = {
  login: (username, password) =>
    api.post('/auth/login', { username, password }),
  register: (username, email, password) =>
    api.post('/auth/register', { username, email, password }),
};

export const adminAPI = {
  getAllOrders: () => api.get('/admin/orders'),
  updateOrderStatus: (orderId, status) => api.put(`/admin/orders/${orderId}/status`, { status }),
  getAllProducts: () => api.get('/admin/products'),
  updateProductStock: (productId, stockQuantity) => api.put(`/admin/products/${productId}/stock`, { stockQuantity }),
};

export const aiAPI = {
  /** Get similar products for a specific product */
  getSimilar: (productId, topN = 4) =>
    axios.post(`${AI_BASE}/recommend/similar`, {
      product_id: productId,
      top_n: topN,
    }),

  /** Get personalized recommendations for a user */
  getUserRecs: (userId, topN = 8) =>
    axios.post(`${AI_BASE}/recommend/user`, {
      user_id: userId,
      top_n: topN,
    }),

  /** Legacy: get recommendations from viewed/purchased IDs */
  getRecommendations: (viewedIds, purchaseIds = []) =>
    axios.post(`${AI_BASE}/recommend`, {
      viewed_ids: viewedIds,
      purchase_ids: purchaseIds,
      top_n: 12,
    }),
};

export default api;
