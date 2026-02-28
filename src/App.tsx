import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Cart from './pages/Cart';
import OrderStatus from './pages/OrderStatus';
import AdminLayout from './pages/Admin/Layout';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <Toaster 
            position="bottom-right"
            toastOptions={{
              className: 'font-sans font-medium',
              style: {
                borderRadius: '16px',
                background: '#FDFBF7',
                color: '#8B3A0F',
                border: '1px solid rgba(139, 58, 15, 0.05)',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
              },
            }}
          />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/order-status/:id" element={<OrderStatus />} />
            <Route path="/admin/*" element={<AdminLayout />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}
