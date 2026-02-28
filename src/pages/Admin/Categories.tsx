import React, { useState, useEffect } from 'react';
import { supabase, type Category } from '../../services/supabase';
import { motion } from 'motion/react';
import { Plus, Edit2, Trash2, Layers } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order');
      if (error) throw error;
      setCategories(data || []);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-serif font-bold text-terracotta">Menu Categories</h2>
          <p className="text-terracotta/60">Organize your menu into logical sections for customers.</p>
        </div>
        <button className="bg-terracotta text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-terracotta/90 transition-all shadow-lg active:scale-95">
          <Plus size={20} /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map(category => (
          <motion.div 
            key={category.id}
            whileHover={{ y: -5 }}
            className="bg-white p-6 rounded-3xl shadow-sm border border-terracotta/5 flex flex-col"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-2xl bg-terracotta/5 flex items-center justify-center text-3xl">
                {category.icon}
              </div>
              <div className="flex items-center gap-1">
                <button className="p-2 text-terracotta/40 hover:text-gold transition-colors">
                  <Edit2 size={18} />
                </button>
                <button className="p-2 text-terracotta/40 hover:text-red-500 transition-colors">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            
            <h3 className="text-xl font-serif font-bold text-terracotta mb-2">{category.name}</h3>
            <p className="text-sm text-terracotta/60 mb-6 flex-1">{category.description}</p>
            
            <div className="flex items-center justify-between pt-4 border-t border-terracotta/5">
              <span className="text-[10px] font-bold uppercase tracking-widest text-terracotta/40">Sort Order: {category.sort_order}</span>
              <span className={cn(
                "px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider",
                category.is_active ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
              )}>
                {category.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
          </motion.div>
        ))}
        
        <button className="border-2 border-dashed border-terracotta/10 rounded-3xl p-8 flex flex-col items-center justify-center text-terracotta/40 hover:border-gold hover:text-gold transition-all group">
          <div className="w-12 h-12 rounded-full bg-terracotta/5 flex items-center justify-center mb-4 group-hover:bg-gold/10">
            <Plus size={24} />
          </div>
          <span className="font-bold">Create New Category</span>
        </button>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
