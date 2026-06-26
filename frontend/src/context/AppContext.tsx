import React, { createContext, useContext, useState, useEffect } from 'react';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'CUSTOMER' | 'ADMIN';
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  price: number;
  category: string;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  items: Array<{
    id: string;
    menuItemId: string;
    quantity: number;
    price: number;
  }>;
}

interface AppContextType {
  user: User | null;
  token: string | null;
  cart: CartItem[];
  oopLogs: string[];
  backendUrl: string;
  login: (email: string, passwordText: string) => Promise<void>;
  register: (name: string, email: string, passwordText: string, role: string, extra?: string) => Promise<void>;
  logout: () => void;
  addToCart: (item: MenuItem, qty: number) => void;
  removeFromCart: (itemId: string) => void;
  updateCartQuantity: (itemId: string, qty: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  addOopLog: (log: string) => void;
  clearOopLogs: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('qb_token'));
  const [cart, setCart] = useState<CartItem[]>([]);
  const [oopLogs, setOopLogs] = useState<string[]>([]);
  
  const backendUrl = 'http://localhost:5002';

  const addOopLog = (msg: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setOopLogs(prev => [`[${timestamp}] ${msg}`, ...prev.slice(0, 19)]);
  };

  const clearOopLogs = () => setOopLogs([]);

  // Restore session
  useEffect(() => {
    if (token) {
      // Decode JWT token loosely to retrieve user details
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUser({
          id: payload.id,
          name: payload.email.split('@')[0], // placeholder name
          email: payload.email,
          role: payload.role
        });
        addOopLog(`System: Restored session for ${payload.role} (${payload.email})`);
      } catch (e) {
        logout();
      }
    }
  }, [token]);

  const login = async (email: string, passwordText: string) => {
    addOopLog(`Action: Attempting Login for email: ${email}`);
    const res = await fetch(`${backendUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: passwordText })
    });
    
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed');

    localStorage.setItem('qb_token', data.token);
    setToken(data.token);
    setUser(data.user);

    addOopLog(`OOP Instantiation: Instantiated User subclass [${data.user.role}] for user ${data.user.name}`);
  };

  const register = async (name: string, email: string, passwordText: string, role: string, extra?: string) => {
    addOopLog(`Action: Registering new user [${role}] - ${name}`);
    const res = await fetch(`${backendUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password: passwordText, role, extra })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Registration failed');

    addOopLog(`OOP Instantiation: Created DB User and domain mapping for ${name} (${role})`);
  };

  const logout = () => {
    addOopLog(`Action: Logging out user ${user?.name || ''}`);
    localStorage.removeItem('qb_token');
    setToken(null);
    setUser(null);
    setCart([]);
  };

  const addToCart = (item: MenuItem, qty: number) => {
    addOopLog(`Composition: Adding MenuItem [${item.name}] to Cart`);
    setCart(prev => {
      const existingIndex = prev.findIndex(ci => ci.menuItem.id === item.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += qty;
        return updated;
      }
      return [...prev, { menuItem: item, quantity: qty }];
    });
  };

  const removeFromCart = (itemId: string) => {
    addOopLog(`Composition: Removing item ID [${itemId}] from Cart`);
    setCart(prev => prev.filter(ci => ci.menuItem.id !== itemId));
  };

  const updateCartQuantity = (itemId: string, qty: number) => {
    addOopLog(`Composition: Updating quantity for item ID [${itemId}] to ${qty}`);
    setCart(prev => {
      if (qty <= 0) return prev.filter(ci => ci.menuItem.id !== itemId);
      return prev.map(ci => ci.menuItem.id === itemId ? { ...ci, quantity: qty } : ci);
    });
  };

  const clearCart = () => {
    addOopLog(`Composition: Cleared all items from Cart`);
    setCart([]);
  };

  const getCartTotal = () => {
    // Matches Backend Cart totalAmount getter
    return cart.reduce((total, ci) => total + ci.menuItem.price * ci.quantity, 0);
  };

  return (
    <AppContext.Provider value={{
      user,
      token,
      cart,
      oopLogs,
      backendUrl,
      login,
      register,
      logout,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      getCartTotal,
      addOopLog,
      clearOopLogs
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
