import React, { useState, useEffect } from 'react';
import { supabase, type Product, type Category } from '../services/supabase';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Plus, Minus, Clock, Flame } from 'lucide-react';

export default function Menu() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const { addItem, updateQuantity, items: cartItems } = useCart();

  useEffect(() => {
    fetchMenuData();
  }, []);

  const fetchMenuData = async () => {
    try {
      const [catRes, prodRes] = await Promise.all([
        supabase.from('categories').select('*').eq('is_active', true).order('sort_order'),
        supabase.from('products').select('*').eq('is_available', true)
      ]);

      if (catRes.data) setCategories(catRes.data);
      if (prodRes.data) setProducts(prodRes.data);
    } catch (error) {
      console.error('Error fetching menu:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesCategory = selectedCategory === 'all' || product.category_id === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         product.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getCartQty = (productId: string) => {
    return cartItems.find(item => item.id === productId)?.quantity || 0;
  };

  return (
    <section id="menu" className="py-24 px-6 max-w-7xl mx-auto">
      <div className="text-center mb-16">
        <h2 className="text-4xl md:text-5xl font-serif font-bold text-terracotta mb-4">Our Sacred Menu</h2>
        <div className="w-24 h-1 bg-gold mx-auto mb-8" />
        
        {/* Search Bar */}
        <div className="max-w-md mx-auto relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-terracotta/40" size={20} />
          <input 
            type="text"
            placeholder="Search for your favorites..."
            className="w-full pl-12 pr-4 py-3 rounded-full border border-terracotta/10 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-3 overflow-x-auto pb-8 no-scrollbar mb-12">
        <button
          onClick={() => setSelectedCategory('all')}
          className={cn(
            "px-6 py-2 rounded-full font-medium whitespace-nowrap transition-all",
            selectedCategory === 'all' 
              ? "bg-terracotta text-white shadow-lg" 
              : "bg-white text-terracotta border border-terracotta/10 hover:border-gold"
          )}
        >
          All Items
        </button>
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={cn(
              "px-6 py-2 rounded-full font-medium whitespace-nowrap transition-all flex items-center gap-2",
              selectedCategory === cat.id 
                ? "bg-terracotta text-white shadow-lg" 
                : "bg-white text-terracotta border border-terracotta/10 hover:border-gold"
            )}
          >
            <span>{cat.icon}</span>
            {cat.name}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="bg-white rounded-2xl h-96 animate-pulse shadow-sm" />
          ))}
        </div>
      ) : (
        <motion.div 
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          <AnimatePresence mode='popLayout'>
            {filteredProducts.map(product => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-terracotta/5"
              >
                <div className="relative h-56 overflow-hidden">
                  {product.image_url ? (
                    <img 
                      src={product.image_url} 
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-saffron/20 to-terracotta/20 flex items-center justify-center text-6xl">
                      {categories.find(c => c.id === product.category_id)?.icon || '🍛'}
                    </div>
                  )}
                  
                  {/* Badges */}
                  <div className="absolute top-4 left-4 flex flex-col gap-2">
                    {product.is_featured && (
                      <span className="bg-gold text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider shadow-md">
                        Chef's Special
                      </span>
                    )}
                    <span className="bg-white/90 backdrop-blur-sm text-terracotta text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1 shadow-sm">
                      <Clock size={12} /> {product.prep_time}m
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-serif font-bold text-terracotta">{product.name}</h3>
                    <span className="text-lg font-bold text-gold">{formatCurrency(product.price)}</span>
                  </div>
                  
                  <p className="text-sm text-terracotta/70 mb-4 line-clamp-2 min-h-[2.5rem]">
                    {product.description}
                  </p>

                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-1">
                      {[...Array(3)].map((_, i) => (
                        <Flame 
                          key={i} 
                          size={14} 
                          className={cn(
                            i < product.spice_level ? "text-red-500 fill-red-500" : "text-gray-200"
                          )} 
                        />
                      ))}
                    </div>

                    {getCartQty(product.id) > 0 ? (
                      <div className="flex items-center gap-3 bg-terracotta/5 rounded-full px-2 py-1">
                        <button 
                          onClick={() => updateQuantity(product.id, getCartQty(product.id) - 1)}
                          className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-terracotta hover:bg-terracotta hover:text-white transition-colors"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="font-bold text-terracotta w-4 text-center">{getCartQty(product.id)}</span>
                        <button 
                          onClick={() => addItem(product)}
                          className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-terracotta hover:bg-terracotta hover:text-white transition-colors"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                    ) : (
                      <button 
                        onClick={() => addItem(product)}
                        className="bg-terracotta text-white px-6 py-2 rounded-full font-bold text-sm hover:bg-terracotta/90 transition-all active:scale-95 shadow-md"
                      >
                        Add to Cart
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
