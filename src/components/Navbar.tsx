import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, User, Menu as MenuIcon, X, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function Navbar() {
  const { profile, signOut } = useAuth();
  const { totalItems } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Menu', href: '/#menu' },
    { name: 'Our Story', href: '/#story' },
    { name: 'Hours', href: '/#hours' },
  ];

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-6 py-4",
      isScrolled ? "bg-cream/90 backdrop-blur-md shadow-md py-3" : "bg-transparent"
    )}>
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="text-2xl md:text-3xl font-serif font-bold text-terracotta group-hover:text-gold transition-colors">
            🍽️ Ayadava Demo
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map(link => (
            <a 
              key={link.name} 
              href={link.href}
              className="font-medium text-terracotta hover:text-gold transition-colors"
            >
              {link.name}
            </a>
          ))}
          
          <div className="flex items-center gap-4 ml-4">
            <Link to="/cart" className="relative p-2 text-terracotta hover:text-gold transition-colors">
              <ShoppingCart size={24} />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-gold text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm">
                  {totalItems}
                </span>
              )}
            </Link>
            
            {profile ? (
              <div className="flex items-center gap-4">
                <Link 
                  to={profile.role === 'admin' ? '/admin' : '/profile'} 
                  className="flex items-center gap-2 text-terracotta hover:text-gold transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center text-gold font-bold">
                    {profile.name[0]}
                  </div>
                  <span className="text-sm font-medium">{profile.name}</span>
                </Link>
                <button onClick={signOut} className="p-2 text-terracotta hover:text-red-500 transition-colors">
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <Link 
                to="/auth" 
                className="bg-gold text-white px-6 py-2 rounded-full font-semibold hover:bg-gold/90 transition-all shadow-md hover:shadow-lg active:scale-95"
              >
                Login
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Menu Toggle */}
        <button 
          className="md:hidden p-2 text-terracotta"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={28} /> : <MenuIcon size={28} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 right-0 bg-cream shadow-xl border-t border-terracotta/10 md:hidden overflow-hidden"
          >
            <div className="flex flex-col p-6 gap-4">
              {navLinks.map(link => (
                <a 
                  key={link.name} 
                  href={link.href}
                  className="text-lg font-medium text-terracotta"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </a>
              ))}
              <hr className="border-terracotta/10" />
              <Link 
                to="/cart" 
                className="flex items-center gap-3 text-lg font-medium text-terracotta"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <ShoppingCart size={24} /> Cart ({totalItems})
              </Link>
              {profile ? (
                <>
                  <Link 
                    to={profile.role === 'admin' ? '/admin' : '/profile'} 
                    className="flex items-center gap-3 text-lg font-medium text-terracotta"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <User size={24} /> My Profile
                  </Link>
                  <button 
                    onClick={() => { signOut(); setIsMobileMenuOpen(false); }}
                    className="flex items-center gap-3 text-lg font-medium text-red-500"
                  >
                    <LogOut size={24} /> Logout
                  </button>
                </>
              ) : (
                <Link 
                  to="/auth" 
                  className="bg-gold text-white text-center py-3 rounded-xl font-bold"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Login / Register
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
