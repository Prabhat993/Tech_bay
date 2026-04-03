import { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const initialState = {
  items: [],
  isOpen: false,
};

function cartReducer(state, action) {
  let newItems;
  switch (action.type) {
    case 'SET_CART': {
      return { ...state, items: action.payload };
    }
    case 'ADD_ITEM': {
      const { product, quantity, cartKey } = action.payload;
      const existing = state.items.find(i => i.product.id === product.id);
      if (existing) {
        newItems = state.items.map(i =>
          i.product.id === product.id
            ? { ...i, quantity: i.quantity + (quantity || 1) }
            : i
        );
      } else {
        newItems = [...state.items, { product: product, quantity: quantity || 1 }];
      }
      localStorage.setItem(cartKey, JSON.stringify(newItems));
      return { ...state, items: newItems, isOpen: true };
    }
    case 'REMOVE_ITEM': {
      const { productId, cartKey } = action.payload;
      newItems = state.items.filter(i => i.product.id !== productId);
      localStorage.setItem(cartKey, JSON.stringify(newItems));
      return { ...state, items: newItems };
    }
    case 'UPDATE_QUANTITY': {
      const { productId, quantity, cartKey } = action.payload;
      newItems = state.items.map(i =>
        i.product.id === productId ? { ...i, quantity: quantity } : i
      );
      localStorage.setItem(cartKey, JSON.stringify(newItems));
      return { ...state, items: newItems };
    }
    case 'CLEAR': {
      const { cartKey } = action.payload;
      localStorage.removeItem(cartKey);
      return { ...state, items: [], isOpen: false };
    }
    case 'TOGGLE':
      return { ...state, isOpen: !state.isOpen };
    case 'CLOSE':
      return { ...state, isOpen: false };
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [state, dispatch] = useReducer(cartReducer, initialState);

  // STRICT DATA ISOLATION: Cart key is strictly tied to the logged in user ID
  // If not logged in, falls back to a guest cart.
  const cartKey = `techbay_cart_${isAuthenticated && user ? user.id : 'guest'}`;

  // Whenever the user changes (login/logout), load their specific cart boundary
  useEffect(() => {
    let items = [];
    try {
      const data = JSON.parse(localStorage.getItem(cartKey) || '[]');
      items = Array.isArray(data) ? data.filter(i => i?.product?.id) : [];
    } catch { 
      items = []; 
    }
    
    dispatch({ type: 'SET_CART', payload: items });
  }, [cartKey]);

  // Hook into auth state to clear cart automatically on logout
  // Only clear memory cart if they just logged out. LocalStorage retains the 
  // tied user cart securely for when they return.
  useEffect(() => {
    if (!isAuthenticated) {
      // Upon logout, switch to guest cart naturally (handled by dependency array above).
      // If we wanted to wipe a user's remote DB cart, we would call AI/Spring API here.
    }
  }, [isAuthenticated]);

  const addToCart = useCallback((product, quantity = 1) => {
    dispatch({ type: 'ADD_ITEM', payload: { product, quantity, cartKey } });
  }, [cartKey]);

  const removeFromCart = useCallback((productId) => {
    dispatch({ type: 'REMOVE_ITEM', payload: { productId, cartKey } });
  }, [cartKey]);

  const updateQuantity = useCallback((productId, quantity) => {
    if (quantity <= 0) {
      dispatch({ type: 'REMOVE_ITEM', payload: { productId, cartKey } });
    } else {
      dispatch({ type: 'UPDATE_QUANTITY', payload: { productId, quantity, cartKey } });
    }
  }, [cartKey]);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR', payload: { cartKey } })
  }, [cartKey]);
  
  const toggleCart = useCallback(() => dispatch({ type: 'TOGGLE' }), []);
  const closeCart = useCallback(() => dispatch({ type: 'CLOSE' }), []);

  const totalItems = state.items.reduce((sum, i) => sum + (i?.quantity || 0), 0);
  const totalPrice = state.items.reduce((sum, i) => sum + ((i?.product?.price || 0) * (i?.quantity || 0)), 0);

  return (
    <CartContext.Provider value={{
      ...state, addToCart, removeFromCart, updateQuantity,
      clearCart, toggleCart, closeCart, totalItems, totalPrice
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
