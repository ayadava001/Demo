import React, { useState, useEffect } from 'react';
import { supabase, type Product, type Category } from '../../services/supabase';
import { formatCurrency } from '../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Search, Edit2, Trash2, Star, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminMenu() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        supabase.from('products').select('*').order('name'),
        supabase.from('categories').select('*').order('sort_order')
      ]);
      if (prodRes.data) setProducts(prodRes.data);
      if (catRes.data) setCategories(catRes.data);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleAvailability = async (product: Product) => {
    try {
      const { error } = await supabase
        .from('products')
        .update({ is_available: !product.is_available })
        .eq('id', product.id);
      if (error) throw error;
      setProducts(prev => prev.map(p => p.id === product.id ? { ...p, is_available: !p.is_available } : p));
      toast.success(`${product.name} is now ${!product.is_available ? 'available' : 'unavailable'}`);
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const toggleFeatured = async (product: Product) => {
    try {
      const { error } = await supabase
        .from('products')
        .update({ is_featured: !product.is_featured })
        .eq('id', product.id);
      if (error) throw error;
      setProducts(prev => prev.map(p => p.id === product.id ? { ...p, is_featured: !p.is_featured } : p));
      toast.success(`${product.name} ${!product.is_featured ? 'added to' : 'removed from'} featured`);
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-serif font-bold text-terracotta">Menu Items</h2>
          <p className="text-terracotta/60">Manage your restaurant's menu, availability, and featured dishes.</p>
        </div>
        <button className="bg-terracotta text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-terracotta/90 transition-all shadow-lg active:scale-95">
          <Plus size={20} /> Add New Item
        </button>
      </div>

      <div className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-terracotta/5">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-terracotta/40" size={20} />
          <input 
            type="text" 
            placeholder="Search products..."
            className="w-full pl-12 pr-4 py-2 rounded-xl border border-terracotta/10 focus:ring-2 focus:ring-gold/20 outline-none"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-terracotta/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-terracotta/5 text-terracotta/40 text-[10px] font-bold uppercase tracking-widest">
                <th className="px-6 py-4">Item</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Featured</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-terracotta/5">
              {filteredProducts.map(product => (
                <tr key={product.id} className="hover:bg-terracotta/5 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-terracotta/5 flex items-center justify-center text-2xl shrink-0 overflow-hidden">
                        {product.image_url ? (
                          <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                          categories.find(c => c.id === product.category_id)?.icon || '🍛'
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-terracotta">{product.name}</p>
                        <p className="text-[10px] text-terracotta/40 truncate max-w-[200px]">{product.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-medium text-terracotta/60">
                      {categories.find(c => c.id === product.category_id)?.name || 'Uncategorized'}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-bold text-terracotta">{formatCurrency(product.price)}</td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => toggleAvailability(product)}
                      className={cn(
                        "flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all",
                        product.is_available ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
                      )}
                    >
                      {product.is_available ? <CheckCircle size={14} /> : <XCircle size={14} />}
                      {product.is_available ? 'Available' : 'Sold Out'}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => toggleFeatured(product)}
                      className={cn(
                        "p-2 rounded-full transition-all",
                        product.is_featured ? "text-gold bg-gold/10" : "text-terracotta/20 hover:text-gold/50"
                      )}
                    >
                      <Star size={20} fill={product.is_featured ? "currentColor" : "none"} />
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button className="p-2 text-terracotta/40 hover:text-gold transition-colors">
                        <Edit2 size={18} />
                      </button>
                      <button className="p-2 text-terracotta/40 hover:text-red-500 transition-colors">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
